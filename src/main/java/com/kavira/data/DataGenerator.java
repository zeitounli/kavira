package com.kavira.data;

import com.kavira.model.Farmer;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * تولید داده‌های نمونه — بدون دیتابیس
 */
public class DataGenerator {

    private static final String[] PROVINCES = {
        "تهران", "اصفهان", "فارس", "خراسان رضوی", "خوزستان",
        "مازندران", "آذربایجان شرقی", "البرز", "کرمان", "گیلان"
    };
    private static final String[] CITIES = {
        "ورامین", "اصفهان", "شیراز", "مشهد", "اهواز",
        "ساری", "تبریز", "کرج", "کرمان", "رشت"
    };
    private static final String[] CROPS = {
        "گندم", "جو", "برنج", "سیب", "پسته", "انگور",
        "گوجه‌فرنگی", "خیار", "نیشکر", "چغندرقند", "زعفران"
    };
    private static final String[] MACHINES = {
        "تراکتور ITM 285", "کمباین کلاس", "تراکتور فرگوسن",
        "سمپاش توربینی", "دروگر", "ماشین آبیاری بارانی"
    };
    private static final String[] STATUSES = {
        "بدون بدهی", "تسهیلات فعال", "بدهی معوق",
        "در انتظار تسهیلات", "رد شده به دلیل بدهی", "خشکسالی"
    };
    private static final String[] TYPES = {"حقیقی", "حقوقی", "مجازی"};
    private static final String[] FIRST_NAMES = {
        "علی", "رضا", "حسین", "محمد", "مهدی",
        "زهرا", "فاطمه", "مریم", "سارا", "نرگس"
    };
    private static final String[] LAST_NAMES = {
        "احمدی", "رضایی", "کریمی", "حسینی", "موسوی",
        "صادقی", "نوری", "رحیمی", "دهقان", "صالحی"
    };

    public static List<Farmer> generate(int count) {
        List<Farmer> list = new ArrayList<>();
        Random rnd = new Random(42);

        // پرونده‌ی خاص
        Farmer special = new Farmer(
            "6249621393", "منیرالدین", "زیتونلی",
            "تهران", "ورامین", "گندم", 5.2, "رد شده به دلیل بدهی");
        special.setFarmerType("حقیقی");
        special.setMobile("09121234567");
        special.setPhone("02133445566");
        special.setPostalCode("3371912345");
        special.setAddress("تهران، ورامین، جاده چرمشهر");
        special.setLandLocation("ورامین، جاده چرمشهر");
        special.setMachinery("تراکتور ITM 285");
        list.add(special);

        for (int i = 0; i < count; i++) {
            String nid = String.valueOf(2000000001L + i);
            String ftype = TYPES[rnd.nextInt(TYPES.length)];
            String fname, lname;
            double area;
            if (ftype.equals("حقوقی")) {
                fname = "شرکت تعاونی " + PROVINCES[rnd.nextInt(PROVINCES.length)];
                lname = "تولیدی";
                area = Math.round((50 + rnd.nextDouble() * 1950) * 10) / 10.0;
            } else {
                fname = FIRST_NAMES[rnd.nextInt(FIRST_NAMES.length)];
                lname = LAST_NAMES[rnd.nextInt(LAST_NAMES.length)];
                area = Math.round((0.5 + rnd.nextDouble() * 99.5) * 10) / 10.0;
            }
            Farmer f = new Farmer(
                nid, fname, lname,
                PROVINCES[rnd.nextInt(PROVINCES.length)],
                CITIES[rnd.nextInt(CITIES.length)],
                CROPS[rnd.nextInt(CROPS.length)],
                area,
                STATUSES[rnd.nextInt(STATUSES.length)]);
            f.setFarmerType(ftype);
            f.setPhone("021" + (10000000 + rnd.nextInt(89999999)));
            f.setMobile("0912" + (1000000 + rnd.nextInt(8999999)));
            f.setPostalCode(String.valueOf(1000000000L + rnd.nextInt(899999999)));
            f.setAddress(f.getProvince() + "، " + f.getCity() + "، روستای نمونه");
            f.setLandLocation("زمین " + f.getCropType() + " در " + f.getCity());
            f.setMachinery(MACHINES[rnd.nextInt(MACHINES.length)]);
            list.add(f);
        }
        return list;
    }
        }
