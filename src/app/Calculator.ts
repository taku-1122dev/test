import { CalcState } from "./CalcState";
import { Evaluator } from "../domain/Evaluator";
import { InputBuffer } from "../domain/InputBuffer";
import { NumberFormatter } from "../domain/NumberFormatter";
import { Operation } from "../domain/Operation";

import type { IDisplay } from "../ui/IDisplay";
import type { KeyToken } from "../ui/KeyToken";

import { Config } from "../utility/Config";
import { DivisionByZeroError } from "../utility/DivisionByZeroError";

/**
 * 電卓全体の状態管理と計算制御を行うクラス
 *
 * @remarks
 * Calculator はアプリ全体の制御役として動作する。
 *
 * 主な責務：
 * - キー入力受付
 * - 状態遷移管理
 * - 計算実行
 * - 表示更新
 *
 * 実際の処理は各専門クラスへ委譲する。
 *
 * @example
 * - 数値入力 → InputBuffer
 * - 計算処理 → Evaluator
 * - 表示整形 → NumberFormatter
 */
export class Calculator {
  /**
   * 現在状態
   */
  private state = CalcState.Ready;

  /**
   * 左辺値
   *
   * @remarks
   * 演算子入力前の値を保持する。
   */
  private leftValue: number | null = null;

  /**
   * 現在選択中の演算子
   */
  private currentOperation: Operation | null =
    null;

  /**
   * 入力値管理
   */
  private readonly buffer =
    new InputBuffer();

  /**
   * 計算処理
   */
  private readonly evaluator =
    new Evaluator();

  /**
   * 表示整形
   */
  private readonly formatter =
    new NumberFormatter(
      Config.Display.MAX_DIGITS
    );

  /**
   * @param display DOM表示制御
   */
  constructor(
    private readonly display: IDisplay
  ) {
    this.render();
  }

  /**
   * キー入力受付
   *
   * @param token 入力キー情報
   *
   * @remarks
   * token.kind に応じて
   * 各入力処理へ振り分ける。
   */
  public handleInput(
    token: KeyToken
  ): void {
    switch (token.kind) {
      case "digit":
        this.handleDigit(token.value);
        break;

      case "decimal":
        this.handleDecimal();
        break;

      case "operator":
        this.handleOperator(token.value);
        break;

      case "equal":
        this.handleEqual();
        break;

      case "clear":
        this.handleClear();
        break;

      case "all_clear":
        this.handleAllClear();
        break;
    }

    /**
     * 状態更新後に画面再描画
     */
    this.render();
  }

  /**
   * 数字入力処理
   *
   * @param value 入力数字
   */
  private handleDigit(
    value: number
  ): void {
    /**
     * 結果表示後の数字入力は
     * 新しい計算開始として扱う
     */
    if (
      this.state ===
      CalcState.ResultShown
    ) {
      this.handleAllClear();
    }

    this.buffer.pushDigit(value);

    /**
     * 演算子入力済みなら
     * 右辺入力状態へ移行する
     */
    this.state =
      this.currentOperation === null
        ? CalcState.InputtingFirst
        : CalcState.InputtingSecond;
  }

  /**
   * 小数点入力処理
   */
  private handleDecimal(): void {
    this.buffer.pushDecimal();

    /**
     * 演算子入力済みなら
     * 右辺入力状態へ移行する
     */
    this.state =
      this.currentOperation === null
        ? CalcState.InputtingFirst
        : CalcState.InputtingSecond;
  }

  /**
   * 演算子入力処理
   *
   * @param operation 入力演算子
   *
   * @remarks
   * - 初回演算子入力時は左辺保持
   * - 連続演算時は中間計算を実行
   */
  private handleOperator(
    operation: Operation
  ): void {
    /**
     * 数値未入力では
     * 演算できないため終了
     */
    if (this.buffer.isEmpty()) {
      return;
    }

    /**
     * 初回演算子入力
     *
     * @example
     * 5 +
     */
    if (this.leftValue === null) {
      this.leftValue =
        this.buffer.toNumber();

      this.buffer.clear();

      this.currentOperation =
        operation;

      this.state =
        CalcState.OperatorEntered;

      return;
    }

    /**
     * 演算子未設定防止
     */
    if (this.currentOperation === null) {
      return;
    }

    /**
     * 連続演算
     *
     * @example
     * 5 + 3 +
     */
    try {
      const result =
        this.evaluator.compute(
          this.leftValue,
          this.currentOperation,
          this.buffer.toNumber()
        );

      /**
       * 中間結果を左辺へ保存
       */
      this.leftValue = result;

      /**
       * 計算結果を入力値へ反映
       *
       * @remarks
       * 次回演算へ利用するため保持する
       */
      this.buffer.setValue(
        String(result)
      );

      this.currentOperation =
        operation;

      this.state =
        CalcState.OperatorEntered;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * イコール入力処理
   */
  private handleEqual(): void {
    /**
     * 左辺または演算子未設定なら
     * 計算不可
     */
    if (
      this.leftValue === null ||
      this.currentOperation === null
    ) {
      return;
    }

    try {
      const result =
        this.evaluator.compute(
          this.leftValue,
          this.currentOperation,
          this.buffer.toNumber()
        );

      /**
       * 計算結果表示
       */
      this.buffer.setValue(
        String(result)
      );

      /**
       * 計算完了後は
       * 次回計算用にリセット
       */
      this.leftValue = null;

      this.currentOperation = null;

      this.state =
        CalcState.ResultShown;
    } catch (error) {
      this.handleError(error);
    }
  }

  /**
   * C処理
   *
   * @remarks
   * 現在入力値のみクリアする
   */
  private handleClear(): void {
    this.buffer.clear();
  }

  /**
   * AC処理
   *
   * @remarks
   * 電卓状態全体を初期化する
   */
  private handleAllClear(): void {
    this.buffer.clear();

    this.leftValue = null;

    this.currentOperation = null;

    this.state = CalcState.Ready;
  }

  /**
   * エラー処理
   *
   * @param error 発生エラー
   *
   * @remarks
   * Error状態へ変更し、
   * エラーメッセージを表示する。
   */
  private handleError(
    error: unknown
  ): void {
    this.state = CalcState.Error;

    /**
     * 0除算エラー
     */
    if (
      error instanceof DivisionByZeroError
    ) {
      this.display.renderError(
        error.message
      );

      return;
    }

    /**
     * その他エラー
     */
    this.display.renderError(
      Config.Display.ERROR_TEXT
    );
  }

  /**
   * 画面表示更新
   *
   * @remarks
   * NumberFormatter を使用して
   * 表示用文字列へ整形する。
   */
  private render(): void {
    /**
     * Error表示中は
     * renderError() の表示を維持する
     */
    if (this.state === CalcState.Error) {
      return;
    }

    /**
     * 演算子入力直後
     *
     * @example
     * 5 +
     */
    if (
      this.buffer.isEmpty() &&
      this.leftValue !== null &&
      this.currentOperation !== null
    ) {
      this.display.render(
        `${this.leftValue} ${this.currentOperation}`
      );

      return;
    }

    /**
     * 未入力状態
     */
    if (this.buffer.isEmpty()) {
      this.display.render(
        Config.Display.ZERO_TEXT
      );

      return;
    }

    /**
     * 通常表示
     */
    this.display.render(
      this.formatter.formatForDisplay(
        this.buffer.toNumber()
      )
    );
  }
}


/**
 * 
 * Calculator は電卓全体の制御役として実装しました。
責務を分離するために、

* 入力値管理 → InputBuffer
* 計算処理 → Evaluator
* 表示整形 → NumberFormatter
* DOM表示 → DomDisplay
へ処理を委譲しています。

Calculator 自体は、
「入力を受け取って状態遷移を管理する」役割に寄せています。

また、CalcState を用いて、

* 初期状態
* 左辺入力中
* 演算子入力後
* 右辺入力中
* 計算結果表示中
* Error状態

を明示的に管理するようにしました。

TSdoc やコメントについては、
後から見返した際に「なぜその処理が必要なのか」が分かるよう、
処理理由や状態遷移意図を書くことを意識しています。

特に early return 部分は、
「なぜここで処理を止めるのか」が分かるようにコメントを追加しました。

 * 
 */