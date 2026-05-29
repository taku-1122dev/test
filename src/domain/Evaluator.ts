import type { Operation } from "./Operation";
import { DivisionByZeroError } from "../utility/DivisionByZeroError";

/**
 * 四則演算を実行するクラス
 *
 * @remarks
 * - 加算
 * - 減算
 * - 乗算
 * - 除算
 * を担当する
 */
export class Evaluator {
  /**
   * 計算を実行する
   *
   * @param leftValue 左辺値
   * @param operation 演算子
   * @param rightValue 右辺値
   *
   * @returns 計算結果
   */
  public compute(
    leftValue: number,
    operation: Operation,
    rightValue: number
  ): number {
    switch (operation) {
      case "+":
        return leftValue + rightValue;

      case "-":
        return leftValue - rightValue;

      case "*":
        return leftValue * rightValue;

      case "/":
        if (rightValue === 0) {
          throw new DivisionByZeroError(
            "0では割れません"
          );
        }

        return leftValue / rightValue;
    }
  }
}

/**
 * default: // ←【Rev】ここを残す場合
        throw new Error("不正な演算子です");
 * 
  残す場合↓

  Operation型により演算子は型安全に保証されていますが、
  将来的な演算子追加や外部入力の混入を考慮して、安全策としてdefault節を残しています。

  消す場合↓

  Operation型で演算子が限定されているため、
  switch文は全網羅されており、default節は不要と判断しました。
 * 
 */