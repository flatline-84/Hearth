import {Info} from "../../utils/info";

export interface AppearanceSharedConfig {
  layout?: "horizontal" | "vertical" | "default";
  fill_container?: boolean;
  primary_info?: Info;
  secondary_info?: Info;
  icon_type?: "icon" | "entity-picture" | "none";
}
