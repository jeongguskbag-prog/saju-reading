// 친구에게 공유하는 링크용 상시 쿠폰 코드(서버·화면 모두에서 쓰므로 저장소 코드와 분리해 둔다).
export const FRIEND_CODE = "친구3000";
export const friendShareUrl = (origin = "https://www.chungirok.com") => `${origin}/?coupon=${encodeURIComponent(FRIEND_CODE)}`;
