// No answers, source material or lookup tables in the client.
export function privateQuestion(value: string) {
  const input = value.normalize("NFKC");
  const compact = input.replace(/[\s._()+-]/g, "");
  return /@|https?:|www\.|[<>]|[\u200b-\u200f]/i.test(input) ||
    /\d{5}|[0-9]{2,3}[가-힣]\d{4}|[공영일이삼사오육칠팔구]{7}|개인정보|계좌번호|집주소|주소알려|고객주소|인증번호|번호판|작성자|주민등록|고객이름|실거주지|개인번호|전화번호|주민번호|연락처|승인코드|차량번호|이메일|카톡|카카오톡|닉네임|계정|아이디|비밀번호|성명|이름은|실명|[가-힣]{2,4}(기사님|고객님)|[가-힣]+(로|길)\d+(?![0-9차])|[0-9]+동[0-9]+호/.test(compact);
}
