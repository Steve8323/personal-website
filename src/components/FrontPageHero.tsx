import Link from "next/link";

export default function FrontPageHero({
  active = null,
}: {
  active?: "writing" | "research" | "fund" | null;
}) {
  const isLanding = active === null;
  const isWriting = active === "writing";
  const isResearch = active === "research";
  const isFund = active === "fund";

  const base =
    "font-bold underline decoration-2 underline-offset-4 transition-colors duration-300 ease-out";
  const landing = `${base} text-[var(--ink)] decoration-[var(--ink)]/45 hover:text-[var(--accent)] hover:decoration-[var(--accent)]`;
  const landingFund = `${base} text-[var(--ink)] decoration-[var(--ink)]/45 hover:text-[var(--fund-accent)] hover:decoration-[var(--fund-accent)]`;
  const activeStyle = `${base} text-[var(--accent)] decoration-[var(--accent)]`;
  const activeFundStyle = `${base} text-[var(--fund-accent)] decoration-[var(--fund-accent)]`;
  const inactiveStyle = `${base} text-[var(--ink3)] decoration-[var(--line)] hover:text-[var(--ink)] hover:decoration-[var(--ink)]/50`;
  const inactiveFundStyle = `${base} text-[var(--ink3)] decoration-[var(--line)] hover:text-[var(--fund-accent)] hover:decoration-[var(--fund-accent)]/60`;

  return (
    <section>
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
        Hey, I&apos;m Steve!
      </h1>
      <p className="mt-5 max-w-xl text-base leading-7 text-[var(--ink2)]">
        I&apos;m searching for a way to not make the world a little bit worse.
        I&apos;m interested in deep tech and deep learning.
      </p>
      <p className="mt-4 max-w-xl text-base leading-7 text-[var(--ink2)]">
        Here you can read{" "}
        <Link
          href="/writing"
          prefetch={true}
          scroll={false}
          aria-current={isWriting ? "page" : undefined}
          className={
            isLanding ? landing : isWriting ? activeStyle : inactiveStyle
          }
        >
          my writing
        </Link>
        , look through{" "}
        <Link
          href="/work"
          prefetch={true}
          scroll={false}
          aria-current={isResearch ? "page" : undefined}
          className={
            isLanding ? landing : isResearch ? activeStyle : inactiveStyle
          }
        >
          my research
        </Link>
        , or check out{" "}
        <Link
          href="/fund"
          prefetch={true}
          scroll={false}
          aria-current={isFund ? "page" : undefined}
          className={
            isLanding
              ? landingFund
              : isFund
                ? activeFundStyle
                : inactiveFundStyle
          }
        >
          my fund
        </Link>
        .
      </p>
    </section>
  );
}
