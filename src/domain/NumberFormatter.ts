import { Config } from "../utility/Config";

/**
 * 数値を画面表示用の文字列へ変換するクラス
 *
 * @remarks
 * - 計算結果表示を担当する
 * - 入力途中状態は formatInput() で扱う
 * - 表示桁数制御を行う
 * - 必要に応じて指数表記へ変換する
 */
export class NumberFormatter {
  /**
   * 表示用へ変換する
   */
  public formatForDisplay(numberValue: number): string {
    /**
     * Infinity / NaN 対策
     */
    if (!Number.isFinite(numberValue)) {
      return Config.Display.ERROR_TEXT;
    }

    /**
     * -0 対策
     */
    if (Object.is(numberValue, -0)) {
      return Config.Display.ZERO_TEXT;
    }

    const absoluteValue = Math.abs(numberValue);

    /**
     * 極大値・極小値は指数表記
     */
    if (
      absoluteValue >= 1e9 ||
      (absoluteValue > 0 &&
        absoluteValue < 1e-6)
    ) {
      return this.toExponentialFormat(
        numberValue
      );
    }

    /**
     * 小数誤差対策
     */
    let displayText = numberValue.toFixed(
      Config.Display.MAX_DIGITS
    );

    /**
     * 小数末尾0削除
     */
    if (displayText.includes(".")) {
      displayText = displayText.replace(
        /\.?0+$/,
        ""
      );
    }

    /**
     * 表示桁数超過
     */
    if (
      this.countDigits(displayText) >
      Config.Display.MAX_DIGITS
    ) {
      return this.toExponentialFormat(
        numberValue
      );
    }

    return displayText;
  }

  /**
   * 入力途中状態を表示する
   *
   * @remarks
   * - "1."
   * - "-"
   * などを維持する
   */
  public formatInput(
    inputText: string
  ): string {
    return inputText;
  }

  /**
   * 指数表記へ変換
   */
  private toExponentialFormat(
    numberValue: number
  ): string {
    /**
     * 指数部取得
     *
     * 例:
     * 1e+10 → "+10"
     */
    const exponentText =
      numberValue
        .toExponential(0)
        .split("e")[1];

    /**
     * e を含めた指数部長
     */
    const exponentLength =
      exponentText.length + 1;

    /**
     * 小数部へ割り当てる桁数
     */
    const fractionalDigits = Math.max(
      Config.Display.MAX_DIGITS -
        exponentLength -
        1,
      0
    );

    return numberValue.toExponential(
      fractionalDigits
    );
  }

  /**
   * 数字のみ桁数カウント
   */
  private countDigits(
    text: string
  ): number {
    return text.replace(
      /[^0-9]/g,
      ""
    ).length;
  }
}

/**
 * 
 * NumberFormatter は「計算結果を画面表示用の文字列へ変換する責務」と
 * して実装しています。
 * 
formatForDisplay() では、
* Infinity / NaN のエラー表示
* -0 対策
* 小数点以下の不要な 0 の削除
* 表示桁数制御
* 極大値・極小値の指数表記変換
など、表示専用の整形処理を担当しています。

また、0.1 + 0.2 のような浮動小数点誤差対策として toFixed() を使用しています。

さらに、
入力途中の "1." や "-" などは計算結果表示とは責務が異なるため、
formatInput() を分離して入力途中状態をそのまま維持する設計にしました。

指数表記については、
単純な固定桁数ではなく、
指数部の長さに応じて小数部の表示桁数を動的に計算することで、
表示桁数制限内に収めるようにしています。
 */
