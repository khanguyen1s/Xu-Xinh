/**
 * Logo chính thức của Xu Xinh (bộ file do chủ dự án cung cấp, nằm ở public/logo/).
 * - LogoMark: biểu tượng đồng xu (coin.png) — dùng cạnh chữ "Xu Xinh" hoặc favicon.
 * - LogoHorizontal: khóa ngang đầy đủ logo + tên + slogan "Chi tiêu thông minh"
 *   (logo-ngang.png 720x340) — dùng ở màn hình độc lập như khảo sát onboarding.
 * File dọc (logo-doc.png) và nền gradient (nen-mau.png) để dành cho các
 * màn hình giới thiệu sau này.
 */

interface LogoMarkProps {
  className?: string;
}

export function LogoMark({ className = "size-9" }: LogoMarkProps) {
  return (
    <img
      src="/logo/coin.png"
      alt=""
      width="130"
      height="130"
      className={`${className} shrink-0`}
    />
  );
}

interface LogoHorizontalProps {
  className?: string;
}

export function LogoHorizontal({ className = "w-52" }: LogoHorizontalProps) {
  return (
    <img
      src="/logo/logo-ngang.png"
      alt="Xu Xinh — Chi tiêu thông minh"
      width="720"
      height="340"
      className={`${className} h-auto max-w-full`}
    />
  );
}
