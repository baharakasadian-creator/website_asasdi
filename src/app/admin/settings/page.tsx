
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { uploadProfileImage } from "@/app/actions/site-settings";

export const metadata = {
  title: "تنظیمات سایت | مسعود. ا.ف",
};

export const instant = false;

export default async function AdminSettingsPage() {
  await requireAdmin();

  const settings = await db.websiteSetting.findUnique({
    where: { id: "main" },
    include: { profileMedia: true },
  });

  return (
    <main className="login-wrap">
      <div className="login-card" style={{ maxWidth: 600 }}>
        <h1>تنظیمات سایت</h1>
        <p>تصویر پروفایل نویسنده</p>

        {settings?.profileMedia?.secureUrl ? (
          <div style={{ margin: "24px 0", textAlign: "center" }}>
            <Image
              src={settings.profileMedia.secureUrl}
              alt="تصویر نویسنده"
              width={240}
              height={280}
              style={{
                width: 240,
                height: 280,
                objectFit: "cover",
                borderRadius: 12,
              }}
            />
            <p>تصویر فعلی نویسنده</p>
          </div>
        ) : (
          <p>هنوز تصویری برای نویسنده ثبت نشده است.</p>
        )}

        <form
          action={uploadProfileImage}
          encType="multipart/form-data"
          style={{ display: "grid", gap: 16, marginTop: 24 }}
        >
          <label htmlFor="profileImage">انتخاب تصویر جدید (JPG، PNG یا WebP)</label>

          <input
            id="profileImage"
            name="profileImage"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
          />

          <button className="button button-primary" type="submit">
            بارگذاری و ذخیره تصویر
          </button>
        </form>

        <Link
          href="/admin"
          className="button button-outline"
          style={{ display: "inline-block", marginTop: 20 }}
        >
          بازگشت به پنل مدیریت
        </Link>
      </div>
    </main>
  );
}
