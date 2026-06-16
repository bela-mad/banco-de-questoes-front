import { Sobre } from "../../components/sobre/sobre";
import { Ajuda } from "../../components/ajuda/ajuda";
import { Navbar } from "../../components/navbar/navbar";
import { Inicio } from "../../components/inicio/inicio";
import { Footer } from "../../components/footer/footer";
import { ComoFunciona } from "../../components/como-funciona/como-funciona";

export const Home = () => {
    return (
        <>
            <header>
                <Navbar />
            </header>
            <main>
                <Inicio id="inicio" />
                <Sobre id="sobre" />
                <ComoFunciona id="como-funciona" />
                <Ajuda id="ajuda" />
            </main>
            <Footer />
        </>
    );
};
