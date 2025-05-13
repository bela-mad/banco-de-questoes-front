import { Inicio } from "../../components/inicio/inicio";
import { Sobre } from "../../components/sobre/sobre";
import { ComoFunciona } from "../../components/como-funciona/como-funciona";
import { Ajuda } from "../../components/ajuda/ajuda";
import { Footer } from "../../components/footer/footer";
import { Navbar } from "../../components/navbar/navbar";

export const Home = () => {
    return (
        <>
            <Navbar/>
            <Inicio id="inicio" />
            <Sobre id="sobre" />
            <ComoFunciona id="como-funciona" />
            <Ajuda id="ajuda" />
            <Footer />
        </>
    );
};
