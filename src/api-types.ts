/** 图片是接口上的路径，用 imageOf 换成能显示的地址 */
export type Banner = { id: string; image: string; label: string };

export type Post = {
  id: string;
  image: string;
  title: string;
  description: string;
  tag: string;
  meta: string;
};

export type Page<Item> = { items: Item[]; hasMore: boolean };

export type Activity = {
  id: string;
  image: string;
  title: string;
  tags: string[];
  /** 2027-01-02 */
  date: string;
  time: string;
  duration: string;
  place: string;
  distance: string;
  people: number;
  seats: number;
  intro: string;
  bring: string[];
  comments: number;
  /** 报了哪天的名，没报是 null */
  signedUpOn: string | null;
};

export type SignUpBody = {
  date: string;
  name: string;
  phone: string;
  experience: string;
  emergency: string;
};
