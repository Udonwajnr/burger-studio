export const metadata = {
  title: { default: "Admin", template: "%s | Burger Studio admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return children;
}
