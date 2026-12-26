import type { Activity, Banner, Post } from "../src/api-types.ts";

/** 没有标点、放不下就只能硬断的一长串，和正常的长句混在一起 */
export const LONG =
  "这是一段特别长的文字，用来看放不下时会不会把旁边的东西挤走SuperLongUnbreakableEnglishWordWithoutAnySpaces1234567890还有后面的内容";

const PHOTOS = [
  "hill-trail", "window-flowers", "baked-bread", "old-town", "pour-over-coffee", "jar-lamp", "winter-market",
] as const;
const TITLES = [
  "周末徒步路线", "冬天的窗台植物", "一小时学会烤面包", "老城区散步地图", "手冲咖啡入门", "旧物改造小课堂", "江边的冬日市集",
] as const;
const TAGS = ["文章", "图集", "课程", "地点"] as const;

const photo = (name: string) => `/photos/${name}.jpg`;

export const banners = (long: boolean): Banner[] =>
  ["river-morning", "winter-market", "weekend-market"].map((name, index) => ({
    id: String(index + 1),
    image: photo(name),
    label: long ? LONG : ["周末徒步：滨江到青山", "江边的冬日市集", "周末市集"][index]!,
  }));

export const posts = (count: number, long: boolean): Post[] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index + 1),
    image: photo(PHOTOS[index % PHOTOS.length]!),
    title: long ? LONG : `${TITLES[index % TITLES.length]} ${index + 1}`,
    description: long ? LONG + LONG : "五条不用爬坡的路线，标了休息的地方和洗手间，第一次来也走得下来。",
    tag: long ? LONG : TAGS[index % TAGS.length]!,
    meta: long ? LONG : `${index + 1} 小时前`,
  }));

export const activity = (long: boolean): Omit<Activity, "signedUpOn"> => ({
  id: "1",
  image: photo("river-morning"),
  title: long ? LONG : "周末徒步：滨江到青山",
  tags: long ? [LONG, LONG] : ["户外", "免费"],
  date: "2027-01-02",
  time: "08:30",
  duration: long ? LONG : "大约 3 小时，下大雨会改期",
  place: long ? LONG : "滨江公园东门",
  distance: "离你 1.2 公里，步行 16 分钟",
  people: 8,
  seats: 4,
  intro: long
    ? LONG.repeat(6)
    : "沿着江边慢慢走到青山脚下，全程 8 公里，路面平坦，第一次参加徒步也走得下来。中途有两处休息点，可以随时离队。",
  bring: long ? [LONG, LONG] : ["一双合脚、防滑的鞋", "一瓶水和一点干粮", "一件薄外套，江边风大"],
  comments: long ? 123456789 : 128,
});
