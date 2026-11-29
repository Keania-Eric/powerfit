import ac from "@/assets/photos/ac.png";
import bulb from "@/assets/photos/bulb.png";
import fan from "@/assets/photos/fan.png";
import fridge from "@/assets/photos/fridge.png";
import laptop from "@/assets/photos/laptop.png";
import tv from "@/assets/photos/tv.png";
import battery from "@/assets/equipment/battery.png";
import inverter from "@/assets/equipment/inverter.png";
import panels from "@/assets/equipment/panels.png";
import arrow from "@/assets/icons/arrow.svg";
import back from "@/assets/icons/back.svg";
import check from "@/assets/icons/check.svg";
import close from "@/assets/icons/close.svg";
import down from "@/assets/icons/down.svg";
import minus from "@/assets/icons/minus.svg";
import plus from "@/assets/icons/plus.svg";
import plusWhite from "@/assets/icons/plus-white.svg";
import search from "@/assets/icons/search.svg";
import type { CategoryId } from "./categories";

export type PhotoKey = "tv" | "fan" | "fridge" | "ac" | "laptop" | "bulb";

export const photos: Record<PhotoKey, string> = { tv, fan, fridge, ac, laptop, bulb };

export const equipmentPhotos = { inverter, battery, panels };

export const icons = { arrow, back, check, close, down, minus, plus, plusWhite, search };

export const categoryPhoto: Record<CategoryId, PhotoKey> = {
  entertainment: "tv",
  cooling: "fan",
  kitchen: "fridge",
  laundry: "bulb",
  lighting: "bulb",
  "home-office": "laptop",
  security: "laptop",
  water: "fan",
  other: "bulb",
};
