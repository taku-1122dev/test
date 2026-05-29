import { describe, it, expect, beforeEach } from "vitest";

import { InputBuffer } from "../domain/InputBuffer";
import { Config } from "../utility/Config";

/**
 * InputBuffer テスト
 *
 * @remarks
 * ユーザー入力中の値管理が正しく動作するか確認する
 */
describe("InputBuffer", () => {
  let buffer: InputBuffer;

  /**
   * 各テスト前に初期化
   */
  beforeEach(() => {
    buffer = new InputBuffer();
  });

  // =========================
  // 基本状態
  // =========================

  describe("isEmpty", () => {
    it("初期状態は true を返す", () => {
      expect(buffer.isEmpty()).toBe(true);
    });

    it("入力後は false を返す", () => {
      buffer.pushDigit(1);

      expect(buffer.isEmpty()).toBe(false);
    });
  });

  describe("getValue", () => {
    it("現在入力値を取得できる", () => {
      buffer.pushDigit(5);

      expect(buffer.getValue()).toBe("5");
    });
  });

  describe("clear", () => {
    it("入力値を空にできる", () => {
      buffer.pushDigit(9);

      buffer.clear();

      expect(buffer.getValue()).toBe("");
    });
  });

  // =========================
  // 数字入力
  // =========================

  describe("pushDigit", () => {
    it("数字を追加できる", () => {
      buffer.pushDigit(1);
      buffer.pushDigit(2);

      expect(buffer.getValue()).toBe("12");
    });

    it('"0" の連続入力を防止する', () => {
      buffer.pushDigit(0);
      buffer.pushDigit(0);

      expect(buffer.getValue()).toBe("0");
    });

    it('"0" の後に別数字入力で置換する', () => {
      buffer.pushDigit(0);

      buffer.pushDigit(5);

      expect(buffer.getValue()).toBe("5");
    });

    it("負数入力中に数字追加できる", () => {
      buffer.pushMinus();

      buffer.pushDigit(3);

      expect(buffer.getValue()).toBe("-3");
    });

    it("最大桁数を超えた入力を無視する", () => {
      for (
        let index = 0;
        index < Config.Input.MAX_DIGITS;
        index++
      ) {
        buffer.pushDigit(1);
      }

      buffer.pushDigit(9);

      expect(buffer.digitCount()).toBe(
        Config.Input.MAX_DIGITS
      );
    });
  });

  // =========================
  // 小数点入力
  // =========================

  describe("pushDecimal", () => {
    it('未入力時は "0." を補完する', () => {
      buffer.pushDecimal();

      expect(buffer.getValue()).toBe("0.");
    });

    it("小数点を追加できる", () => {
      buffer.pushDigit(1);

      buffer.pushDecimal();

      expect(buffer.getValue()).toBe("1.");
    });

    it("小数点重複入力を防止する", () => {
      buffer.pushDigit(1);

      buffer.pushDecimal();
      buffer.pushDecimal();

      expect(buffer.getValue()).toBe("1.");
    });
  });

  // =========================
  // 負数入力
  // =========================

  describe("pushMinus", () => {
    it('未入力時のみ "-" を設定する', () => {
      buffer.pushMinus();

      expect(buffer.getValue()).toBe("-");
    });

    it("入力済みの場合は無視する", () => {
      buffer.pushDigit(5);

      buffer.pushMinus();

      expect(buffer.getValue()).toBe("5");
    });
  });

  // =========================
  // 桁数
  // =========================

  describe("digitCount", () => {
    it("数字のみを桁数として数える", () => {
      buffer.pushMinus();

      buffer.pushDigit(1);

      buffer.pushDecimal();

      buffer.pushDigit(5);

      expect(buffer.digitCount()).toBe(2);
    });
  });

  // =========================
  // 数値変換
  // =========================

  describe("toNumber", () => {
    it("入力値を数値へ変換できる", () => {
      buffer.pushDigit(1);
      buffer.pushDigit(2);

      expect(buffer.toNumber()).toBe(12);
    });

    it("小数を数値変換できる", () => {
      buffer.pushDigit(1);

      buffer.pushDecimal();

      buffer.pushDigit(5);

      expect(buffer.toNumber()).toBe(1.5);
    });

    it("未入力時は 0 を返す", () => {
      expect(buffer.toNumber()).toBe(0);
    });

    it('"-" のみなら 0 を返す', () => {
      buffer.pushMinus();

      expect(buffer.toNumber()).toBe(0);
    });
  });
});

/**
InputBuffer のテストでは、
「入力中の値を正しく管理できているか」を確認しています。

InputBuffer の責務が、
・数字入力
・小数点入力
・負数入力
・桁数制御
・数値変換
などの入力管理に限定されているため、
各メソッドごとに状態変化を確認する形でテストを作成しました。

また、
0 の連続入力防止や、
小数点重複防止、
最大桁数制限など、
境界値になりやすい部分も確認しています。

describe で責務ごとに分類することで、
「どの機能のテストか」を追いやすい構成にしました。
 */
