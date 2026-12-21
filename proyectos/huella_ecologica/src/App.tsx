import Header from "./components/Header/Header";
import Main from "./components/Main/Main";
import Footer from "./components/Footer/Footer";
import TreeNav from "./components/TreeNav/TreeNav";

function App() {
  return (
    <div className="contenido_central">
      <Header />
      <div className="page-layout">
        <TreeNav />
        <Main />
      </div>
      <Footer />
    </div>
  );
}

export default App;
