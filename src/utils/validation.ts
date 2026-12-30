export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

/** 한글·영문·숫자 2~10자 (공백·특수문자 불가) */
export const isValidNickname = (value: string) => /^[가-힣A-Za-z0-9]{2,10}$/.test(value)

/**
 * 영문·숫자·특수문자를 모두 포함한 8~20자.
 * 키보드로 입력하는 영문·숫자·특수문자(ASCII)만 받고, 한글·공백·이모지는 받지 않는다.
 */
export const isValidPassword = (value: string) =>
  /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d])[!-~]{8,20}$/.test(value)
