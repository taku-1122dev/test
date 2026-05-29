/**
 * 電卓の状態を管理する定数オブジェクト
 *
 * @remarks
 * Calculator が現在どの状態なのかを表す。
 *
 * 状態によって、
 * - 入力できるキー
 * - 表示内容
 * - 実行する処理
 *
 * を切り替える。
 */
export const CalcState = {
  /**
   * 初期状態
   *
   * @remarks
   * - 起動直後
   * - AC直後
   * - まだ何も入力していない状態
   */
  Ready: "READY",

  /**
   * 1つ目の数値入力中
   *
   * @example
   * 12
   * 3.14
   * -5
   */
  InputtingFirst: "INPUTTING_FIRST",

  /**
   * 演算子入力済み状態
   *
   * @remarks
   * 次の数値入力待ち状態
   *
   * @example
   * 12 +
   */
  OperatorEntered: "OPERATOR_ENTERED",

  /**
   * 2つ目の数値入力中
   *
   * @example
   * 12 + 5
   */
  InputtingSecond: "INPUTTING_SECOND",

  /**
   * 計算結果表示状態
   *
   * @example
   * 12 + 5 = 17
   */
  ResultShown: "RESULT_SHOWN",

  /**
   * エラー状態
   *
   * @remarks
   * 0除算などの計算エラー時
   */
  Error: "ERROR",
} as const;

/**
 * CalcState の値のみ許可する型
 *
 * @remarks
 * 以下のような文字列型になる
 *
 * @example
 * "READY"
 * | "INPUTTING_FIRST"
 * | "ERROR"
 */
export type CalcState =
  typeof CalcState[keyof typeof CalcState];



  /**
   * CalcState は、電卓が現在どの状態なのかを明確に管理するために作成しました。

例えば、

* 初期状態
* 1つ目入力中
* 演算子入力後
* 2つ目入力中
* 結果表示中
* エラー状態
などを分けています。
状態を分けることで、
「今どの入力を受け付けるべきか」を明確にでき、
Calculator の条件分岐を整理しやすくしています。

また、研修資料に合わせて
enum ではなく `as const + union型` を採用しました。
理由としては、

* TypeScript の補完が効く
* 型安全に扱える
* enum より軽量
* 値と型を1セットで管理できる
ためです。
   * 
   *
   */