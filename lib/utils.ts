import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind 클래스 충돌을 정리해 주는 공통 유틸. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
