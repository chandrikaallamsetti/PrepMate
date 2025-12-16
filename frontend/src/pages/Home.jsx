import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import Features from "../components/Features";
import Footer from "../components/Footer";

const Home = () => {
  const rawUser = localStorage.getItem("user");
  const user = rawUser ? JSON.parse(rawUser) : null;
  const firstName = user?.firstName || "";

  return (
    <>
      <Navbar /><div className="home-hero" style={{ paddingTop: "0px" }}> 
      </div>
      <HeroSection/>
      <Features />
      <Footer />
    </>
  );
};

export default Home;
