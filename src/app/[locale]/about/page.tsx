
import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { isLocale, messages } from "@/lib/locale";
import { notFound } from "next/navigation";

export const metadata = { title: "About | Masoud. A.F" };

export const instant = false;

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) notFound();

  const locale = localeParam;
  const fa = locale === "fa";
  const t = messages[locale];

  const settings = await db.websiteSetting
    .findUnique({ where: { id: "main" } })
    .catch(() => null);

  const bio =
    (fa ? settings?.biographyFa : settings?.biographyEn) || t.aboutText;

  const profile = settings?.profileMediaId
    ? await db.media
        .findUnique({ where: { id: settings.profileMediaId } })
        .catch(() => null)
    : null;

  const author = fa ? "مسعود. ا.ف" : "Masoud. A.F";

  return (
    <>
      <header className="page-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link href={`/${locale}`}>{t.nav.home}</Link>
            {" / "}
            {t.nav.about}
          </div>
          <h1 className="page-title">{t.aboutTitle}</h1>
        </div>
      </header>

      <section className="page-content">
        <div className="container about-layout">
          <div className="profile-frame">
            {profile ? (
              <Image
                src={profile.secureUrl}
                alt={fa ? profile.altFa : profile.altEn}
                width={600}
                height={720}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <span>م.ا</span>
            )}
          </div>

          <div className="about-copy" dir={fa ? "rtl" : "ltr"}>
            <div className="eyebrow">
              {fa ? "نویسنده و پژوهشگر" : "AUTHOR & RESEARCHER"}
            </div>

            <h2>{author}</h2>

            {fa ? (
              <div className="author-biography" dir="rtl">
                <p>
                  نگاه و باور من از جایی آغاز می‌شود که انسان، پیش از آن‌که رفتار کند، جهان را در ذهن خویش ادراک می‌کند. سال‌هاست که در نوشتن و پژوهش، به روان‌شناسی ادراک و فلسفه زیسته انسان می‌اندیشم؛ به این پرسش ساده و دشوار که ما یکدیگر را چگونه می‌بینیم، و آن دیدن، رفتار ما را چگونه می‌سازد.
                </p>

                <p>
                  من باور دارم مهربانی یک احساس گذرا نیست؛ یک شیوه ادراک است. وقتی انسان دیگری را نه به‌صورت یک نام، یک نقش یا یک خاطره، بلکه به‌صورت یک حضور زنده می‌بیند، مهرورزیدن دیگر وظیفه نیست؛ طبیعی‌ترین پاسخ اوست. حتی یک جمله محبت‌آمیز، اگر به‌موقع گفته شود، می‌تواند در زیستگاه یک انسان نوری بیفروزد که هیچ تشریفاتی پس از رفتنش نمی‌تواند آن را بازگرداند.
                </p>

                <p>
                  این باور شخصی من است و به باور دیگران احترام می‌گذارم؛ اما برای ارضای روانی خویش، به تشریفات پس از مرگ اعتقادی ندارم. آنچه پس از مرگ انجام می‌شود، بیشتر آرامش بازماندگان است تا بهره آن‌که رفته است. من ترجیح می‌دهم سهم خویش را در زمان زندگی ادا کنم؛ در حضور، در عمل، در یک نگاه، یک دست، یک جمله.
                </p>

                <p>
                  اگر همه ما به این ادراک برسیم که در کنار هم، با مهربانی، چه لذت و انرژی‌ای برای خودمان می‌سازیم، دیگر نیازی به خشم و غضب نخواهد بود؛ زیرا خشم اغلب از جایی می‌آید که انسان، دیگری را ندیده است.
                </p>

                <p>
                  و در برخورد با آنان که چنین نمی‌اندیشند، همه‌چیز برای من به یک جمله بازمی‌گردد که در زندگی خویش به کار می‌برم: اگر این شخص با چنین رفتار ناپسندی، به این درک رسیده بود که رنجاندن چه اثر مخربی بر دیگری دارد، چنین نمی‌کرد و چنین نمی‌گفت. درک، بلوغ است و نبود آن، نارس بودن؛ و انسان نارس را با خشم نمی‌توان به بلوغ رساند، همان‌گونه که میوه نارس را با فشار نمی‌توان شیرین کرد. پس به جای پاسخ دادن به رنج با رنج، می‌کوشم همان ادراکی را زنده نگه دارم که اگر روزی در او بیدار شود، خودش راه مهربانی را خواهد یافت.
                </p>

                <p>
                  کتاب‌های من تلاشی است برای همین دیدن؛ برای آن‌که گل را به دست زنده بدهیم، پیش از آن‌که دست‌ها از گرفتن بازبمانند.
                </p>
              </div>
            ) : (
              <div className="author-biography" dir="ltr">
                <p>
                  My perspective and beliefs begin with the idea that before a human being acts, they first perceive the world within their own mind. For many years, through writing and research, I have reflected on the psychology of perception and the lived philosophy of human existence. I remain drawn to a simple yet profound question: How do we see one another, and how does that way of seeing shape our behavior?
                </p>

                <p>
                  I believe kindness is not a passing emotion; it is a way of perceiving the world. When we see another person not merely as a name, a role, or a memory, but as a living presence, kindness is no longer an obligation. It becomes the most natural human response. Even a single affectionate sentence, spoken at the right moment, can light a spark in someone's life that no ceremony after their departure can ever restore.
                </p>

                <p>
                  This is my personal belief, and I respect the beliefs of others. However, for my own peace of mind, I do not believe in rituals performed after death. What takes place after someone passes away often brings comfort to those left behind rather than offering any benefit to the person who has departed. I would rather give what I can while I am alive: through my presence, my actions, a glance, a helping hand, or a single sentence.
                </p>

                <p>
                  If we all came to understand the joy and energy we could create for ourselves by treating one another with kindness, there would be no need for anger or hostility. Anger often begins where one human being has failed to truly see another.
                </p>

                <p>
                  When I encounter people who do not share this way of thinking, I return to a principle I try to live by: If that person truly understood the harm their hurtful behavior could cause another human being, they would neither act nor speak in that way. Understanding is a sign of maturity; its absence is a form of immaturity. We cannot make an unripe person mature through anger, just as we cannot make an unripe fruit sweet by applying pressure. Rather than answering pain with pain, I try to keep alive the very understanding that, if it ever awakens within another person, may lead them to discover the path of kindness for themselves.
                </p>

                <p>
                  My books are an attempt to express this way of seeing: to place a flower into living hands before those hands can no longer receive it.
                </p>
              </div>
            )}

            <p
              style={{
                fontWeight: 700,
                marginTop: 24,
                textAlign: fa ? "right" : "left",
              }}
            >
              {author}
            </p>

            <Link className="text-link" href={`/${locale}/contact`}>
              {t.nav.contact}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
