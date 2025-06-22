import './styles.css';
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import { Footer } from "../../components/footer/footer";
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";

const API_URL = "http://localhost:3000";

export const MonteSuaLista = () => {
   // Dados de matéria, assunto e subassunto
   const [materiasData, setMateriasData] = useState([]);
   const [assuntosData, setAssuntosData] = useState({});
   const [subassuntosData, setSubassuntosData] = useState({});

   // Elementos expandidos (guardam outros dentro)
   const [materiasExpandidas, setMateriasExpandidas] = useState({});
   const [assuntosExpandidos, setAssuntosExpandidos] = useState({});

   // Elementos que estão selecionados no checkbox
   const [materiasSelecionadas, setMateriasSelecionadas] = useState({});
   const [assuntosSelecionados, setAssuntosSelecionados] = useState({});
   const [subassuntosSelecionados, setSubassuntosSelecionados] = useState({});

   // Outros filtros
   const [selected, setSelected] = useState([]); // mudar nome
   const [nomeLista, setNomeLista] = useState("");
   const [comImagem, setQuestoesComImagens] = useState(false);
   const [quantidadeQuestoes, setQuantidadeQuestoes] = useState(1);
   const [dificuldades, setDificuldades] = useState({
      facil: false,
      medio: false,
      dificil: false
   });
   const [tiposQuestao, setTiposQuestao] = useState({
      discursiva: false,
      objetiva: false,
      multipla_escolha: false,
      v_ou_f: false
   });
   const [comGabarito, setGerarComGabarito] = useState(false);

   const navigate = useNavigate();

   function extrairSelecionados(obj) {
      return Object.entries(obj)
         .filter(([_, value]) => value)
         .map(([key]) => key);
   }

   // Função que filtra as questões de acordo com as opções selecionadas
   const handleFilterQuestions = async (event) => {

      event.preventDefault();

      const filtros = {
         materias: extrairSelecionados(materiasSelecionadas),
         assuntos: extrairSelecionados(assuntosSelecionados),
         subassuntos: extrairSelecionados(subassuntosSelecionados),
         tipo_resposta: extrairSelecionados(tiposQuestao) || null,
         nivel_dificuldade: extrairSelecionados(dificuldades) || null,
         comImagem: comImagem,
         comGabarito: comGabarito,
         quantidade: quantidadeQuestoes
      };

      try {
         const res = await axios.post(`${API_URL}/questoes/select-random`, filtros);
         const questoesFiltradas = res.data;

         // Salva as informações
         localStorage.setItem('questoesFiltradas', JSON.stringify(questoesFiltradas));
         localStorage.setItem('nomeLista', nomeLista);
         localStorage.setItem('formatosSelecionados', JSON.stringify(selected));

         navigate('/edicao');
      } catch (error) {
         console.error("Erro ao filtrar questões: ", error);
      }
   }

   // Executado quando esse componente for inicializado
   useEffect(() => {
      const loadInitialData = async () => {
         try {
            const materiasResponse = await getMateriaData();
            const materias = materiasResponse?.data || [];

            for (const materia of materias) {
               const materiaId = materia.id;

               // Busca os assuntos
               const assuntosResponse = await axios.get(`${API_URL}/materia-assunto/${materiaId}/assuntos`);
               const assuntos = assuntosResponse.data;

               setAssuntosData(prev => ({
                  ...prev,
                  [materiaId]: assuntos,
               }));

               // Para cada assunto, busca os subassuntos
               for (const assunto of assuntos) {
                  const assuntoId = assunto.id;

                  const subassuntosResponse = await axios.get(`${API_URL}/assunto-subassunto/${assuntoId}/subassuntos`);
                  const subassuntos = subassuntosResponse.data;

                  setSubassuntosData(prev => ({
                     ...prev,
                     [assuntoId]: subassuntos,
                  }));
               }
            }

            console.log("Dados iniciais carregados.");
         } catch (error) {
            console.error("Erro ao carregar dados iniciais:", error);
         }
      };

      loadInitialData();
   }, []);

   // Lista de funcionalidades
   // 1. Expandir matérias, recuperar seus assuntos
   // 2. Expandir assuntos, recuperar seus subassuntos
   // 3. Ao marcar matéria, marcar todos os seus respectivos assuntos e subassuntos
   // 4. Ao marcar assunto, marcar todos os respectivos subassuntos
   // 5. Ao desmarcar matéria, desmarcar todos os seus respectivos assuntos e subassuntos
   // 6. Ao desmarcar assunto, desmarcar todos os respectivos subassuntos
   // 7. Recuperar todas as matérias
   // 8. Recuperar todos os assuntos de uma matéria expandida
   // 9. Recuperar todos os subassuntos de um assunto expandido

   // Função que recupera todas as matérias
   const getMateriaData = async () => {
      try {
         const res = await axios.get(`${API_URL}/materias`);
         setMateriasData(res.data);
         return res;
      } catch (error) {
         console.log(error);
         return null;
      }
   }

   // Função para buscar assuntos quando uma matéria é expandida
   const fetchAssuntosByMateria = async (materiaIndex) => {
      try {
         // Busca pela requisição os assuntos para cada matéria e armazena em assuntos
         const res = await axios.get(`${API_URL}/materia-assunto/${materiaIndex}/assuntos`);
         const assuntos = res.data;

         setAssuntosData(prev => ({
            ...prev,
            [materiaIndex]: assuntos,
         }));
      } catch (error) {
         console.error(`Erro ao buscar assuntos para matéria ${materiaIndex}:`, error);
         setAssuntosData(prev => ({
            ...prev,
            [materiaIndex]: []
         }));
      }
   };

   // Função que alterna (expande/colapsa) a matéria selecionada
   const toggleMateria = (materiaIndex) => {
      setMateriasExpandidas((prev) => ({
         ...prev,
         [materiaIndex]: !prev[materiaIndex],
      }));
   };

   // Função que marca/desmarca todos os assuntos e todos os 
   // subassuntos de acordo com a ação de marcar/desmarcar matéria
   const toggleMateriaSelection = (materiaIndex, assuntos) => {
      const shouldSelect = !materiasSelecionadas[materiaIndex];

      // Atualiza seleção da matéria
      setMateriasSelecionadas(prev => ({
         ...prev,
         [materiaIndex]: shouldSelect,
      }));

      // Atualiza seleção dos assuntos
      const updatedAssuntos = {};
      const updatedSubassuntos = {};

      if (Array.isArray(assuntos)) {
         for (const assunto of assuntos) {
            const assuntoKey = `${assunto.id}`;
            updatedAssuntos[assuntoKey] = shouldSelect;

            // Busca subassuntos já carregados no estado
            const subassuntos = subassuntosData[assunto.id] || [];
            if (Array.isArray(subassuntos)) {
               subassuntos.forEach((subassunto) => {
                  const subassuntoKey = `${subassunto.id}`;
                  updatedSubassuntos[subassuntoKey] = shouldSelect;
               });
            }
         }
      }

      setAssuntosSelecionados((prev) => ({
         ...prev,
         ...updatedAssuntos,
      }));

      setSubassuntosSelecionados((prev) => ({
         ...prev,
         ...updatedSubassuntos,
      }));
   };

   // Função que verifica se todos os subassuntos de um assunto estão selecionados
   const isAssuntoChecked = (materiaIndex, assuntoIndex, subassuntos) => {
      if (!subassuntos || !Array.isArray(subassuntos) || subassuntos.length === 0) {
         // Se não houver subassuntos, verificamos o estado do assunto diretamente
         const key = `${assuntoIndex}`;
         return assuntosSelecionados[key] === true;
      }

      return subassuntos.every((subassunto) =>
         subassuntosSelecionados[`${subassunto.id}`] === true
      );
   };

   // Função que alterna (expande/colapsa) o assunto selecionado, com base na matéria
   const toggleAssunto = (materiaIndex, assuntoIndex) => {
      if (!materiaIndex || !assuntoIndex) return;
      const key = `${assuntoIndex}`;
      setAssuntosExpandidos((prev) => ({
         ...prev,
         [key]: !prev[key],
      }));
   };

   // Função que alterna (expande/colapsa) o subassunto selecionado, com base na matéria e no assunto
   const toggleSubassunto = (materiaIndex, assuntoIndex, subassuntoIndex) => {
      if (!materiaIndex || !assuntoIndex || !subassuntoIndex) return;
      const key = `${subassuntoIndex}`;
      const shouldSelect = !subassuntosSelecionados[key];

      setSubassuntosSelecionados((prev) => {
         const updated = {
            ...prev,
            [key]: shouldSelect,
         };
         // Após atualizar o subassunto, verificar se todos os subassuntos de todos os assuntos da matéria estão marcados
         const assuntos = assuntosData[materiaIndex] || [];
         const materiaContinuaMarcada = assuntos.every((assunto) => {
            const subassuntos = subassuntosData[assunto.id] || [];
            if (subassuntos.length === 0) {
               // Se não houver subassuntos, verifica se o assunto está marcado
               return assuntosSelecionados[`${assunto.id}`] === true;
            }
            // Todos os subassuntos do assunto precisam estar marcados
            return subassuntos.every((sub) => {
               if (sub.id === subassuntoIndex) {
                  return shouldSelect;
               }
               return updated[`${sub.id}`] === true;
            });
         });
         setMateriasSelecionadas((prevMaterias) => ({
            ...prevMaterias,
            [materiaIndex]: materiaContinuaMarcada,
         }));
         return updated;
      });

      // Após atualizar subassunto, também atualizar o estado do assunto
      setAssuntosSelecionados((prev) => {
         const subassuntos = subassuntosData[assuntoIndex] || [];
         const allChecked = subassuntos.length > 0 && subassuntos.every((sub) => {
            if (sub.id === subassuntoIndex) {
               return shouldSelect;
            }
            return subassuntosSelecionados[`${sub.id}`] === true;
         });
         return {
            ...prev,
            [`${assuntoIndex}`]: allChecked,
         };
      });
   };

   // Função que marca/desmarca os subassuntos, de acordo com a ação de marcar/desmarcar assunto do usuário
   const handleAssuntoCheckboxClick = (materiaIndex, assuntoIndex, subassuntos) => {
      if (!Array.isArray(subassuntos)) return;

      const shouldSelect = !isAssuntoChecked(materiaIndex, assuntoIndex, subassuntos);
      const updates = {};

      // Se não tiver subassuntos, apenas marca o assunto no estado materiasSelecionadas
      if (!subassuntos || !Array.isArray(subassuntos) || subassuntos.length === 0) {
         const assuntoKey = `${assuntoIndex}`;
         setAssuntosSelecionados(prev => ({
            ...prev,
            [assuntoKey]: shouldSelect
         }));
      } else {
         // Marca ou desmarca todos os subassuntos
         subassuntos.forEach((subassunto) => {
            const key = `${subassunto.id}`;
            updates[key] = shouldSelect;
         });

         setSubassuntosSelecionados((prev) => ({
            ...prev,
            ...updates,
         }));
      }

      // Verifica se todos os assuntos da matéria estão marcados
      const todosAssuntos = assuntosData[materiaIndex] || [];
      const todosAssuntosMarcados = todosAssuntos.every((assunto) => {
         if (assunto.id === assuntoIndex) {
            return shouldSelect;
         }
         return isAssuntoChecked(materiaIndex, assunto.id, subassuntosData[assunto.id] || []);
      });

      // Atualiza o estado da matéria
      setMateriasSelecionadas((prev) => ({
         ...prev,
         [materiaIndex]: todosAssuntosMarcados,
      }));

      const assuntoKey = `${assuntoIndex}`;
      setAssuntosExpandidos((prev) => ({
         ...prev,
         [assuntoKey]: true, // Garante que ele fique expandido
      }));
   };

   // Função para lidar com mudanças nos checkboxes de dificuldade
   const handleDificuldadeChange = (nivel) => {
      setDificuldades(prev => ({
         ...prev,
         [nivel]: !prev[nivel]
      }));
   };

   // Função para lidar com mudanças nos checkboxes de tipo de questão
   const handleTipoQuestaoChange = (tipo) => {
      setTiposQuestao(prev => ({
         ...prev,
         [tipo]: !prev[tipo]
      }));
   };

   // Função para lidar com cliques nos botões de formato
   const handleFormatClick = (format) => {
      setSelected((prevSelected) =>
         prevSelected.includes(format)
            ? prevSelected.filter((item) => item !== format)
            : [...prevSelected, format]
      );
   };

   // Função para lidar com mudanças no checkbox de questões com imagens
   const handleCheckboxChange = (e) => {
      setQuestoesComImagens(e.target.checked);
   };

   return (
      <div className="monte-lista">
         <NavbarSimples />
         <div className="conteudo-geral">
            <h1>Monte sua Lista</h1>
            <div className="form">
               <label>Nome da lista</label>
               <input
                  type="text"
                  value={nomeLista}
                  onChange={(e) => setNomeLista(e.target.value)}
               />
               <div className="assuntos">
                  <label>Assuntos</label>
                  <div id="conteudo">
                     {materiasData && materiasData.map((materia, materiaIndex) => (
                        <div key={materiaIndex}>
                           <div className="materia-header">
                              <input
                                 type="checkbox"
                                 checked={materiasSelecionadas[materia.id] === true}
                                 onChange={() => toggleMateriaSelection(materia.id, assuntosData[materia.id] || [])}
                              />
                              <span onClick={() => toggleMateria(materia.id)}>
                                 {materia.nome}
                              </span>
                           </div>
                           {materiasExpandidas[materia.id] && (
                              <div style={{ paddingLeft: "20px" }}>
                                 {assuntosData &&
                                    Array.isArray(assuntosData[materia.id]) &&
                                    assuntosData[materia.id].length > 0 &&
                                    assuntosData[materia.id].map((assunto, assuntoIndex) => (
                                       <div key={assuntoIndex}>
                                          <div className="assunto-header">
                                             <input
                                                type="checkbox"
                                                checked={isAssuntoChecked(materia.id, assunto.id, subassuntosData[assunto.id] || [])}
                                                onChange={() => handleAssuntoCheckboxClick(materia.id, assunto.id, subassuntosData[assunto.id] || [])}
                                             />
                                             <span onClick={() => toggleAssunto(materia.id, assunto.id)}>
                                                {assunto.nome}
                                             </span>
                                          </div>
                                          {assuntosExpandidos && assuntosExpandidos[`${assunto.id}`] && (
                                             <div style={{ paddingLeft: "20px" }}>
                                                {subassuntosData &&
                                                   Array.isArray(subassuntosData[assunto.id]) &&
                                                   subassuntosData[assunto.id].length > 0 &&
                                                   subassuntosData[assunto.id].map((subassunto, subassuntoIndex) => (
                                                      <div key={subassuntoIndex}>
                                                         <input
                                                            type="checkbox"
                                                            checked={subassuntosSelecionados[`${subassunto.id}`] === true}
                                                            onChange={() => toggleSubassunto(materia.id, assunto.id, subassunto.id)}
                                                         />
                                                         {subassunto.nome}
                                                      </div>
                                                   ))}
                                             </div>
                                          )}
                                       </div>
                                    ))
                                 }
                              </div>
                           )}
                        </div>
                     ))}
                  </div>
               </div>
               <div className="nivel-dificuldade">
                  <label>Nível de Dificuldade</label>
                  <div id="conteudo">
                     <ul>
                        <li>
                           <input
                              type="checkbox"
                              checked={dificuldades.facil}
                              onChange={() => handleDificuldadeChange('facil')}
                           />
                           Fácil
                        </li>
                        <li>
                           <input
                              type="checkbox"
                              checked={dificuldades.medio}
                              onChange={() => handleDificuldadeChange('medio')}
                           />
                           Médio
                        </li>
                        <li>
                           <input
                              type="checkbox"
                              checked={dificuldades.dificil}
                              onChange={() => handleDificuldadeChange('dificil')}
                           />
                           Difícil
                        </li>
                     </ul>
                  </div>
               </div>
               <div className="tipo-questao">
                  <label>Tipo de Questão</label>
                  <div id="conteudo">
                     <ul>
                        <li>
                           <input
                              type="checkbox"
                              checked={tiposQuestao.discursiva}
                              onChange={() => handleTipoQuestaoChange('discursiva')}
                           />
                           Discursiva
                        </li>
                        <li>
                           <input
                              type="checkbox"
                              checked={tiposQuestao.objetiva}
                              onChange={() => handleTipoQuestaoChange('objetiva')}
                           />
                           Objetiva
                        </li>
                        <li>
                           <input
                              type="checkbox"
                              checked={tiposQuestao.multipla_escolha}
                              onChange={() => handleTipoQuestaoChange('multipla_escolha')}
                           />
                           Múltipla Escolha
                        </li>
                        <li>
                           <input
                              type="checkbox"
                              checked={tiposQuestao.v_ou_f}
                              onChange={() => handleTipoQuestaoChange('v_ou_f')}
                           />
                           V ou F (verdadeiro ou falso)
                        </li>
                     </ul>
                  </div>
               </div>
               <div className="config-adicional">
                  <div className="config-num">
                     <label>Quantidade de questões</label>
                     <input
                        type="number"
                        min="1"
                        max="20"
                        value={quantidadeQuestoes}
                        onChange={(e) => setQuantidadeQuestoes(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                     />
                  </div>
                  <ul id="opcoes">
                     <li>
                        <input
                           type="checkbox"
                           checked={comGabarito}
                           onChange={(e) => setGerarComGabarito(e.target.checked)}
                        />
                        Gerar lista com gabarito
                     </li>
                     <li>
                        <input
                           type="checkbox"
                           onChange={handleCheckboxChange}
                           checked={comImagem}
                        />{" "}
                        Questões com imagens
                        {comImagem && (
                           <p className="warning">
                              (não há garantia de que apareçam questões com imagens, pois são
                              escolhidas aleatoriamente)
                           </p>
                        )}
                     </li>
                  </ul>
               </div>
               <div className="formato-lista">
                  <p>Escolha o formato em que a lista será gerada</p>
                  <button
                     type="button"
                     className={`button ${selected.includes('.pdf') ? 'selected' : ''}`}
                     onClick={() => handleFormatClick('.pdf')}
                  >
                     .pdf
                  </button>
                  <button
                     type="button"
                     className={`button ${selected.includes('.docx') ? 'selected' : ''}`}
                     onClick={() => handleFormatClick('.docx')}
                  >
                     .docx
                  </button>
               </div>
               <button
                  type="submit"
                  onClick={handleFilterQuestions}>Conferir questões</button>
            </div>
         </div>
         <Footer />
      </div>
   )
}