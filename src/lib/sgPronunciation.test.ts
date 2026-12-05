import { describe, it, expect } from "vitest";
import { toSingaporePhoneticScript } from "./sgPronunciation";

const FIFTY_FIVE_SINGAPORE_ITEMS: Array<[string, string]> = [
  // Kopitiam Drinks (12)
  ["Kopi C Siew Dai Peng, Dabao", "koh-pee see syew dye peng, dah-bow"],
  ["Kopi O Kosong", "koh-pee oh koh-song"],
  ["Kopi O Gao", "koh-pee oh gow"],
  ["Kopi Di Lo", "koh-pee dee loh"],
  ["Kopi Pua Sio", "koh-pee pwah syoh"],
  ["Teh C Gah Dai Peng", "teh see gah dye peng"],
  ["Teh O Siew Dai", "teh oh syew dye"],
  ["Teh Tarik", "teh tah-reek"],
  ["Teh Halia Kurang Manis", "teh hah-lee-ah koo-rahng mah-nees"],
  ["Yuan Yang Peng", "yuen yahng peng"],
  ["Milo Gao Peng", "my-loh gow peng"],
  ["Air Bandung Siew Bing", "ah-yer bahn-doong syew bing"],

  // Hokkien & Teochew Hawker Dishes (15)
  ["Char Kway Teow, Mai Hum, Gah Hiam", "chah kway tyow, my hum, gah hee-ahm"],
  ["Bak Chor Mee", "bahk chaw mee"],
  ["Mee Pok Tah, Siew Hiam, Dabao", "mee pohk tah, syew hee-ahm, dah-bow"],
  ["Mee Kia, Mai Hiam", "mee kyah, my hee-ahm"],
  ["Hokkien Mee, Gah Sambal", "hoh-kyen mee, gah sahm-bahl"],
  ["Chai Tow Kway", "chye tow kway"],
  ["Chwee Kueh", "chwee kway"],
  ["Orh Luak", "aw lwahk"],
  ["Bak Kut Teh, You Tiao", "bahk koot teh, yoh tyow"],
  ["Kway Chap", "kway chahp"],
  ["Wanton Mee, Char Siew", "wahn-tahn mee, chah syew"],
  ["Ban Mian, Shao La", "bahn myen, shao lah"],
  ["Yong Tau Foo, Bu Yao La", "yong tow foo, boo yow lah"],
  ["Cai Png, Jia Fan, Jia La", "tsye png, jyah fahn, jyah lah"],
  ["Hakka Lei Cha", "hahk-kah lay chah"],

  // Malay & Peranakan Dishes (12)
  ["Nasi Lemak, Tambah Sambal, Bungkus", "nah-see luh-mahk, tahm-bah sahm-bahl, boong-koos"],
  ["Nasi Padang, Rendang", "nah-see pah-dahng, ruhn-dahng"],
  ["Mee Rebus, Lebih Pedas", "mee ruh-boos, luh-beh puh-dahs"],
  ["Mee Soto, Begedil", "mee soh-toh, buh-guh-deel"],
  ["Soto Ayam, Tak Nak Pedas", "soh-toh ah-yahm, tahk nahk puh-dahs"],
  ["Ayam Penyet, Kurang Pedas", "ah-yahm puhn-yet, koo-rahng puh-dahs"],
  ["Satay, Ketupat", "sah-tay, kuh-too-paht"],
  ["Lontong, Biasa", "lon-tong, byah-sah"],
  ["Katong Laksa, Sambal Belacan", "kah-tong lahk-sah, sahm-bahl buh-lah-chahn"],
  ["Ayam Buah Keluak, Tambah Nasi", "ah-yahm bwah kuh-lwahk, tahm-bah nah-see"],
  ["Popiah", "poh-pyah"],
  ["Rojak, Tak Nak Sambal", "roh-jahk, tahk nahk sahm-bahl"],

  // Indian & Indian-Muslim Dishes (8)
  ["Roti Prata, Kuah Banjir, Bungkus", "roh-tee prah-tah, kwah bahn-jeer, boong-koos"],
  ["Nasi Briyani, Kuah Lebih", "nah-see bree-yah-nee, kwah luh-beh"],
  ["Chicken Biryani", "Chicken beer-yah-nee"],
  ["Murtabak", "moor-tah-bahk"],
  ["Mee Goreng", "mee goh-reng"],
  ["Thosai", "toh-sai"],
  ["Masala Dosa, Vadai", "mah-sah-lah doh-sah, vah-day"],
  ["Sup Tulang", "soop too-lahng"],

  // Kuih, Snacks & Desserts (10)
  ["Kaya Toast", "kah-yah toast"],
  ["Kueh Pie Tee", "kway pye tee"],
  ["Tutu Kueh", "too-too kway"],
  ["Putu Piring", "poo-too pee-ring"],
  ["Ondeh Ondeh, Kueh Salat", "on-day on-day, kway sah-laht"],
  ["Ang Ku Kueh", "ahng koo kway"],
  ["Ice Kachang", "ice kah-chahng"],
  ["Chendol", "chuhn-dohl"],
  ["Cheng Tng", "cheng teng"],
  ["Tau Huay", "tow hway"],
];

describe("Singapore 57-Item Multilingual Pronunciation Engine", () => {
  it("contains at least 55 distinct Singaporean food and drink items", () => {
    expect(FIFTY_FIVE_SINGAPORE_ITEMS.length).toBeGreaterThanOrEqual(55);
  });

  for (const [rawItem, expectedPhonetic] of FIFTY_FIVE_SINGAPORE_ITEMS) {
    it(`accurately respells "${rawItem}" -> "${expectedPhonetic}"`, () => {
      expect(toSingaporePhoneticScript(rawItem)).toBe(expectedPhonetic);
    });
  }
});
