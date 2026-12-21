import { HttpError } from "../utils/httpError.js";

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const assertValidSignupInput = ({ loginId, password, name }) => {
  if (!loginId?.trim() || !password || !name?.trim()) {
    throw new HttpError(400, "아이디, 비밀번호, 이름은 필수입니다.");
  }

  if (!PASSWORD_REGEX.test(password)) {
    throw new HttpError(
      400,
      "비밀번호는 8자 이상이며 영문과 숫자를 각각 1자 이상 포함해야 합니다.",
    );
  }
};

export const assertValidLoginInput = ({ loginId, password }) => {
  if (!loginId?.trim() || !password) {
    throw new HttpError(400, "아이디와 비밀번호를 입력해 주세요.");
  }
};
