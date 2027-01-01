// 線上報名：頁面內直接填寫，送到「官網諮詢_收件程式」（dada-win 帳號 Apps Script）。
// endpoint 留空＝頁面顯示「線上報名尚未開通」並列出電話，不會送出資料。
// 舊 Google 表單網址保留在 oldFormUrl 備查，網站不再連過去。
window.FORM_URL = "#booking";
window.SIGNUP = {
  endpoint: "https://script.google.com/macros/s/AKfycby5WU16IT5_U7cZywx8sqv27EQB9Tz8X08zgqj4VPfGsJuUQrbGAMa08MUrLSeTw1a2/exec",
  consentVersion: "consent-2027-01-noname",
  phones: ["06-2085709", "06-2085121"],
  oldFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfD_CTDfrcNU2T7Jo8W89xRsFgW3OmkWDczmLRWegr_O1ofkw/viewform"
};
