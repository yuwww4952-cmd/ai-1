export type ShippingStatus = '무료배송' | '추가 구매 안내' | '배송비 부과';

export interface CalculationSuccess {
  ok: true;
  originalPrice: number;
  discountAmount: number;
  freeShippingThreshold: number;
  paymentAmount: number;
  status: ShippingStatus;
  shortfall: number | null;
  shortfallMessage: string | null;
}

export interface CalculationError {
  ok: false;
  message: '값을 확인해 주세요';
  detail: string;
}

export type CalculationOutcome = CalculationSuccess | CalculationError;

export const EXTRA_PURCHASE_RANGE = 5000;

export function formatWon(value: number): string {
  return `${value.toLocaleString('ko-KR')}원`;
}

function parseNumericInput(raw: string): number | null {
  const normalized = raw.trim().replace(/,/g, '');
  if (normalized === '') {
    return null;
  }
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) {
    return Number.NaN;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function calculateShipping(
  originalPriceRaw: string,
  discountAmountRaw: string,
  freeShippingThresholdRaw: string
): CalculationOutcome {
  const originalPrice = parseNumericInput(originalPriceRaw);
  const discountAmount = parseNumericInput(discountAmountRaw);
  const freeShippingThreshold = parseNumericInput(freeShippingThresholdRaw);

  if (
    originalPrice === null ||
    discountAmount === null ||
    freeShippingThreshold === null
  ) {
    return {
      ok: false,
      message: '값을 확인해 주세요',
      detail: '상품정가, 할인금액, 무료배송 기준을 모두 입력해 주세요.',
    };
  }

  if (
    Number.isNaN(originalPrice) ||
    Number.isNaN(discountAmount) ||
    Number.isNaN(freeShippingThreshold)
  ) {
    return {
      ok: false,
      message: '값을 확인해 주세요',
      detail: '숫자 형식으로 입력해 주세요.',
    };
  }

  if (originalPrice < 0 || discountAmount < 0 || freeShippingThreshold < 0) {
    return {
      ok: false,
      message: '값을 확인해 주세요',
      detail: '0 이상의 값을 입력해 주세요. 음수는 입력할 수 없습니다.',
    };
  }

  if (discountAmount > originalPrice) {
    return {
      ok: false,
      message: '값을 확인해 주세요',
      detail: '할인금액은 상품정가보다 클 수 없습니다.',
    };
  }

  const paymentAmount = originalPrice - discountAmount;

  let status: ShippingStatus;
  if (paymentAmount >= freeShippingThreshold) {
    status = '무료배송';
  } else if (paymentAmount >= freeShippingThreshold - EXTRA_PURCHASE_RANGE) {
    status = '추가 구매 안내';
  } else {
    status = '배송비 부과';
  }

  const shortfall =
    status === '무료배송' ? null : freeShippingThreshold - paymentAmount;
  const shortfallMessage =
    shortfall === null ? null : `${formatWon(shortfall)} 더 구매하면 무료배송`;

  return {
    ok: true,
    originalPrice,
    discountAmount,
    freeShippingThreshold,
    paymentAmount,
    status,
    shortfall,
    shortfallMessage,
  };
}
