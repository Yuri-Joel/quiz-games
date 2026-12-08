// Players log in with only an e-mail, so the e-mail is their identity. Other
// players only ever see this masked form: "yurijoel@gmail.com" becomes
// "yuri*****@***.com".
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  const visible = local.slice(0, Math.min(4, Math.max(1, local.length - 1)));
  const tld = domain.includes(".") ? domain.slice(domain.lastIndexOf(".")) : "";
  return `${visible}*****@***${tld}`;
}
