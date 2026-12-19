// 디자인 확인용 화면 : PC에서도 폰 틀 없이 넓게 (components/AppFrame.tsx, data-no-frame)
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span data-no-frame hidden />
      {children}
    </>
  );
}
