/**
 * 入力キー種別を管理する定数
 *
 * @remarks
 * - KeyToken.kind の値として使用する
 * - UI入力の意味を統一する
 */
export const InputKeyType = {
  /** 数字入力 */
  Number: "number",

  /** 小数点入力 */
  Point: "point",

  /** 加算 */
  Plus: "plus",

  /** 減算 */
  Minus: "minus",

  /** 乗算 */
  Multiply: "multiply",

  /** 除算 */
  Divide: "divide",

  /** イコール */
  Equal: "equal",

  /** クリア */
  ClearEntry: "clear_entry",

  /** オールクリア */
  AllClear: "all_clear",

  /** バックスペース */
  Back: "back",
} as const;


/**
 * 
 * InputKeyType は、KeyToken.kind に使用する文字列を一元管理
 * するための定数ファイルとして作成しました。
当初は typeof を使った Union 型も定義していましたが、
現状の設計ではその型を他で利用していなかったため、責務を整理して削除しました。
型管理は KeyToken.ts 側で行い、
InputKeyType.ts は「定数管理だけ」に役割を限定しています。
 */