interface Payload {
  orderId: string;
  star: number;
  review?: string;
  anonymous?: boolean;
}

export default function buildRatingPayload({ orderId, star, review, anonymous }: Payload) {
  const out: any = { orderId, star };
  if (review && review.trim().length) out.review = review.trim();
  if (typeof anonymous === 'boolean') out.anonymous = anonymous;
  return out;
}
