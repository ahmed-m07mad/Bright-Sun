import Footer from './Footer';
import Header from './Header';
import SearchBar from './SearchBar';

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <SearchBar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
