import Navbar from "../Components/Navbar";
import MonkeyBookTrans from "../Components/MonkeyBookOverlay";
import Footer from "../Components/Footer";
import QuickView from "../Components/QuickView";



function Home() {
  return (
    <>
      <Navbar />
      <main className="container">


          <section id="QuickView">
          <QuickView />
          </section>

          

          {/* <section id="CompanyDepartmentTrans">
          <CompanyDepartmentTrans />
          </section> */}


       
        
            <MonkeyBookTrans />


      </main>
      
       <Footer />
    </>
  );
}

export default Home;