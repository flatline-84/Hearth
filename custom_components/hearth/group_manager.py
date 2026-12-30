"""
Tells a platform when to rebuild its group entities.

Once after Home Assistant has started, because entities of late integrations
(MQTT, ...) are missing before that, then each time a member entity or its
device changes area. Used by every group platform and by sensor.py's numeric
aggregates.

Ported from Linus Brain (utils/group_manager.py).
"""

import logging
from collections.abc import Awaitable, Callable
from typing import Any

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_call_later

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)


def _async_listen_started_once(
    hass: HomeAssistant, handler: Callable[[Event], None]
) -> Callable[[], None]:
    """
    Run handler once on EVENT_HOMEASSISTANT_STARTED; return a safe unsubscribe.

    A one-time listener removes itself when the event fires, so calling the
    remove function returned by async_listen_once afterwards makes HA core log
    "Unable to remove unknown job listener". The returned unsubscribe is a
    no-op once the event has fired.
    """
    fired = False

    @callback
    def _on_started(event: Event) -> None:
        nonlocal fired
        fired = True
        handler(event)

    remove = hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _on_started)

    @callback
    def _unsub() -> None:
        if not fired:
            remove()

    return _unsub


class PlatformGroupManager:
    """
    Platform-level manager for managing multiple group entities.

    A single listener manages every group of the platform.

    Usage:
    - Create one instance in async_setup_entry()
    - Provide a callback that determines which groups to refresh
    - Cleanup is handled via entry.async_on_unload()
    """

    def __init__(
        self,
        hass: HomeAssistant,
        monitored_domains: list[str],
        startup_delay: float = 2.0,
    ) -> None:
        """
        Initialize the platform-level refresh manager.

        Args:
            hass: Home Assistant instance
            monitored_domains: List of entity domains to monitor
            startup_delay: Seconds to wait after HA startup
        """
        self.hass = hass
        self._monitored_domains = monitored_domains
        self._startup_delay = startup_delay

        # Startup state
        self._startup_complete = hass.is_running

        # Callbacks registered by platform
        self._startup_callback: Callable[[], Awaitable[None]] | None = None
        self._update_callback: (
            Callable[[str, dict[str, Any]], Awaitable[None]] | None
        ) = None

    def register_callbacks(
        self,
        startup_callback: Callable[[], Awaitable[None]],
        update_callback: Callable[[str, dict[str, Any]], Awaitable[None]],
    ) -> None:
        """
        Register callbacks for startup and updates.

        Args:
            startup_callback: Called after HA startup + delay
            update_callback: Called when an entity or device changes area
                (entity_id or device_id, changes)
        """
        self._startup_callback = startup_callback
        self._update_callback = update_callback

    def setup_listeners(self) -> tuple[Callable[[], None], ...]:
        """
        Set up event listeners.

        Returns:
            Tuple of unsubscribe functions to register with entry.async_on_unload()
        """
        unsubs = []

        # Startup handler
        if not self._startup_complete:

            @callback
            def _ha_started(_event):
                """Handle HA startup."""
                _LOGGER.debug(
                    "PlatformGroupManager: HA started, scheduling refresh in %.1fs",
                    self._startup_delay,
                )

                async def _delayed_refresh(_now):
                    """Execute refresh after delay."""
                    self._startup_complete = True
                    if self._startup_callback:
                        await self._startup_callback()

                async_call_later(self.hass, self._startup_delay, _delayed_refresh)

            unsubs.append(_async_listen_started_once(self.hass, _ha_started))
        else:
            _LOGGER.debug("PlatformGroupManager: HA already running")

        # Entity registry listener
        @callback
        def _entity_registry_updated(event: Event) -> None:
            """Handle entity registry updates."""
            # Skip processing until startup is complete
            if not self._startup_complete:
                return

            action = event.data.get("action")
            if action != "update":
                return

            entity_id = event.data.get("entity_id")
            if not entity_id:
                return

            # Check if area-related field changed
            changes = event.data.get("changes", {})
            if "area_id" not in changes and "device_id" not in changes:
                return

            # Check if monitored domain
            domain = entity_id.split(".")[0]
            if domain not in self._monitored_domains:
                return

            # Trigger update callback
            if self._update_callback:
                _LOGGER.debug(
                    "PlatformGroupManager: Entity %s area changed",
                    entity_id,
                )
                # Ensure we create a coroutine for async_create_task
                coro = self._update_callback(entity_id, changes)
                self.hass.async_create_task(coro)  # type: ignore[arg-type]

        unsubs.append(
            self.hass.bus.async_listen(
                "entity_registry_updated",  # type: ignore[arg-type]
                _entity_registry_updated,
            )
        )

        # Device registry listener: an entity without its own area inherits
        # its device's, so moving a device to another area (or deleting the
        # area) changes group membership without any entity registry event.
        @callback
        def _device_registry_updated(event: Event) -> None:
            """Handle a device changing area."""
            if not self._startup_complete:
                return
            if event.data.get("action") != "update":
                return
            changes = event.data.get("changes", {})
            if "area_id" not in changes:
                return

            device_id = event.data["device_id"]
            # Only devices carrying a monitored entity, never this
            # integration's own group devices (placed in their area at build).
            if not any(
                entity.domain in self._monitored_domains and entity.platform != DOMAIN
                for entity in er.async_entries_for_device(
                    er.async_get(self.hass), device_id
                )
            ):
                return

            if self._update_callback:
                _LOGGER.debug("PlatformGroupManager: Device %s area changed", device_id)
                coro = self._update_callback(device_id, changes)
                self.hass.async_create_task(coro)  # type: ignore[arg-type]

        unsubs.append(
            self.hass.bus.async_listen(
                dr.EVENT_DEVICE_REGISTRY_UPDATED,
                _device_registry_updated,
            )
        )

        return tuple(unsubs)
