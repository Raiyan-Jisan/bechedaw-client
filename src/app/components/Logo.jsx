import Link from "next/link";

export default function Logo({ href = "/", className = "" }) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${className}`}
      aria-label="Bechedaw.com home"
    >
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="40" height="40" rx="14" fill="#174B3E" />
        <path d="M10 15.5C10 14.67 10.67 14 11.5 14H27.5C28.33 14 29 14.67 29 15.5V29H10V15.5Z" fill="#FFFDF7" />
        <path d="M15 14V11.5C15 10.67 15.67 10 16.5 10H22.5C23.33 10 24 10.67 24 11.5V14" stroke="#FFFDF7" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M10 19.5H29M18 19.5V22H21V19.5" stroke="#174B3E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29.5 9L30.7 11.3L33 12.5L30.7 13.7L29.5 16L28.3 13.7L26 12.5L28.3 11.3L29.5 9Z" fill="#E9A43B" />
      </svg>
      <span className="font-heading text-[1.25rem] font-bold leading-none tracking-tight text-base-content">
        Bechedaw<span className="text-primary">.com</span>
      </span>
    </Link>
  );
}
