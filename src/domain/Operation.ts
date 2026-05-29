/**
 * 電卓で使用する演算子
 */

export const Operation = {
  Add: "+",
  Subtract: "-",
  Multiply: "*",
  Divide: "/",
} as const;

export type Operation =
  typeof Operation[keyof typeof Operation];