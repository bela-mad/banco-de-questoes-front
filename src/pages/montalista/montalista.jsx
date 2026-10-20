import './styles.css';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { listAvailability } from '../../services/list-availability';
import { Footer } from "../../components/footer/footer";
import { NavbarSimples } from "../../components/navbar-simples/navbar-simples";

const API_URL = import.meta.env.VITE_API_URL;

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'instant'
  })
}

function extrairSelecionados(obj) {
  return Object.entries(obj)
    .filter((entry) => entry[1])
    .map(([key]) => key);
}

function gerarIdSeguro(valor) {
  return String(valor)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'item';
}

export const MonteSuaLista = () => {
  // Dados de matéria, assunto e subassunto
  const [materiasData, setMateriasData] = useState([]);
  const [assuntosData, setAssuntosData] = useState({});
  const [subassuntosData, setSubassuntosData] = useState({});
  const [fontesData, setFontesData] = useState([]);
  const [availableQuestions, setAvailableQuestions] = useState(null);
  const [availabilityError, setAvailabilityError] = useState(false);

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
  const [semImagem, setQuestoesSemImagens] = useState(false);
  const [quantidadeQuestoes, setQuantidadeQuestoes] = useState(0);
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
  const [fontesSelecionadas, setFontesSelecionadas] = useState({});
  const [comGabarito, setGerarcomGabarito] = useState(false);
  const [errors, setErrors] = useState({
    assuntos: false,
    dificuldade: false,
    tipoQuestao: false,
    quantidade: false,
    formato: false
  });
  const [mensagemFeedback, setMensagemFeedback] = useState("");
  const [mostrarAvisoIndisponiveis, setMostrarAvisoIndisponiveis] = useState(false);
  const [isCarregandoQuestoes, setIsCarregandoQuestoes] = useState(false);
  const assuntosRef = useRef(null);
  const dificuldadeRef = useRef(null);
  const tipoQuestaoRef = useRef(null);
  const quantidadeRef = useRef(null);
  const formatoRef = useRef(null);
  const avisoIndisponiveisRef = useRef(null);

  useEffect(() => {
    if (!mostrarAvisoIndisponiveis) return;
    const dialog = avisoIndisponiveisRef.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, [mostrarAvisoIndisponiveis]);

  const navigate = useNavigate();

  const availabilityFilters = useMemo(() => ({
    materias: extrairSelecionados(materiasSelecionadas),
    assuntos: extrairSelecionados(assuntosSelecionados),
    subassuntos: extrairSelecionados(subassuntosSelecionados),
    tipo_resposta: extrairSelecionados(tiposQuestao),
    nivel_dificuldade: extrairSelecionados(dificuldades),
    fonte: extrairSelecionados(fontesSelecionadas),
    semImagem,
  }), [materiasSelecionadas, assuntosSelecionados, subassuntosSelecionados, tiposQuestao, dificuldades, fontesSelecionadas, semImagem]);
  const availability = useMemo(() => availableQuestions === null ? null : listAvailability(availableQuestions, availabilityFilters), [availableQuestions, availabilityFilters]);
  const unavailable = (group, value) => availability !== null && !availability.counts[group][value];
  const optionProps = (group, value, checked) => ({
    disabled: unavailable(group, value) && !checked,
    'data-unavailable': unavailable(group, value),
    'aria-description': unavailable(group, value) ? 'Sem questões disponíveis para os filtros atuais.' : undefined,
    title: unavailable(group, value) ? 'Sem questões disponíveis para os filtros atuais.' : undefined,
  });
  const hasUnavailableSelections = availability && Object.entries(availabilityFilters).some(([group, values]) =>
    Array.isArray(values) && values.some(value => unavailable(group, value)));
  const hasFilters = Object.values(availabilityFilters).some(value => Array.isArray(value) ? value.length > 0 : value);
  const numQuestoes = hasFilters ? availability?.total ?? 0 : 0;

  useEffect(() => {
    setMostrarAvisoIndisponiveis(false);
  }, [availabilityFilters]);

  useEffect(() => {
    if (availability !== null) {
      setQuantidadeQuestoes(value => Math.min(value, numQuestoes));
    }
  }, [availability, numQuestoes]);

  const selecionarMaterias = (selecionar) => {
    const materias = {};
    const assuntos = {};
    const subassuntos = {};
    for (const materia of materiasData) {
      const marcar = selecionar && !unavailable('materias', materia.id);
      materias[materia.id] = marcar;
      for (const assunto of assuntosData[materia.id] || []) {
        assuntos[assunto.id] = marcar && !unavailable('assuntos', assunto.id);
        for (const sub of subassuntosData[assunto.id] || []) {
          subassuntos[sub.id] = assuntos[assunto.id] && !unavailable('subassuntos', sub.id);
        }
      }
    }
    setMateriasSelecionadas(materias);
    setAssuntosSelecionados(assuntos);
    setSubassuntosSelecionados(subassuntos);
  };

  const scrollToFirstError = (erros) => {
    const campos = [
      ['assuntos', assuntosRef],
      ['dificuldade', dificuldadeRef],
      ['tipoQuestao', tipoQuestaoRef],
      ['quantidade', quantidadeRef],
      ['formato', formatoRef],
    ];

    const primeiroErro = campos.find(([campo]) => erros[campo]);
    if (!primeiroErro) return;

    const elemento = primeiroErro[1].current;
    if (!elemento) return;

    elemento.scrollIntoView({ behavior: 'smooth', block: 'center' });

    const input = elemento.querySelector('input, button');
    if (input) {
      setTimeout(() => input.focus({ preventScroll: true }), 350);
    }
  };

  // Função que filtra as questões de acordo com as opções selecionadas
  const continuarSemIndisponiveis = () => {
    const filtrosRevisados = Object.fromEntries(Object.entries(availabilityFilters).map(([grupo, valores]) => [
      grupo,
      Array.isArray(valores) ? valores.filter(valor => !unavailable(grupo, valor)) : valores,
    ]));
    const selecao = valores => Object.fromEntries(valores.map(valor => [valor, true]));
    setMateriasSelecionadas(selecao(filtrosRevisados.materias));
    setAssuntosSelecionados(selecao(filtrosRevisados.assuntos));
    setSubassuntosSelecionados(selecao(filtrosRevisados.subassuntos));
    setDificuldades(selecao(filtrosRevisados.nivel_dificuldade));
    setTiposQuestao(selecao(filtrosRevisados.tipo_resposta));
    setFontesSelecionadas(selecao(filtrosRevisados.fonte));
    setMostrarAvisoIndisponiveis(false);
    handleFilterQuestions(null, filtrosRevisados);
  };

  const handleFilterQuestions = async (event, filtrosRevisados = null) => {
    if (isCarregandoQuestoes) return;
    event?.preventDefault();
    setMensagemFeedback("");
    setMostrarAvisoIndisponiveis(!filtrosRevisados && Boolean(hasUnavailableSelections));
    const selecoes = filtrosRevisados || availabilityFilters;
    const totalDisponivel = filtrosRevisados ? listAvailability(availableQuestions, filtrosRevisados).total : numQuestoes;
    const novosErros = {
      assuntos: false,
      dificuldade: false,
      tipoQuestao: false,
      quantidade: false,
      formato: false
    };

    // Validações
    const assuntosSelecionadosArray = [
      ...selecoes.materias,
      ...selecoes.assuntos,
      ...selecoes.subassuntos
    ];
    const dificuldadesSelecionadas = selecoes.nivel_dificuldade;
    const tiposQuestaoSelecionados = selecoes.tipo_resposta;

    // Usar o mesmo valor controlado pelo limite disponível nos filtros
    const quantidade = filtrosRevisados ? Math.min(quantidadeQuestoes, totalDisponivel) : quantidadeQuestoes;
    if (filtrosRevisados) setQuantidadeQuestoes(quantidade);

    if (assuntosSelecionadosArray.length === 0) {
      novosErros.assuntos = true;
    }

    if (dificuldadesSelecionadas.length === 0) {
      novosErros.dificuldade = true;
    }

    if (tiposQuestaoSelecionados.length === 0) {
      novosErros.tipoQuestao = true;
    }

    if (!Number.isSafeInteger(quantidade) || quantidade <= 0 || quantidade > totalDisponivel) {
      novosErros.quantidade = true;
    }

    if (selected.length === 0) {
      novosErros.formato = true;
    }

    if (Object.values(novosErros).some(Boolean)) {
      setErrors(novosErros);
      setMensagemFeedback("Preencha os filtros destacados para conferir as questões.");
      requestAnimationFrame(() => scrollToFirstError(novosErros));
      return;
    }

    if (!filtrosRevisados && hasUnavailableSelections) {
      return;
    }

    setErrors(novosErros);

    const fontesSelecionadasArray = selecoes.fonte;
    const filtros = {
      materias: selecoes.materias,
      assuntos: selecoes.assuntos,
      subassuntos: selecoes.subassuntos,
      tipo_resposta: selecoes.tipo_resposta,
      nivel_dificuldade: selecoes.nivel_dificuldade,
      comGabarito: comGabarito,
      semImagem: semImagem,
      quantidade: quantidade
    };

    if (fontesSelecionadasArray.length > 0) {
      filtros.fonte = fontesSelecionadasArray;
    }

    setIsCarregandoQuestoes(true);

    try {
      const res = await axios.post(`${API_URL}/questoes/select-random`, filtros);
      const questoesFiltradas = res.data;

      if (!Array.isArray(questoesFiltradas) || questoesFiltradas.length === 0) {
        setMensagemFeedback("Nenhuma questão foi encontrada com os filtros selecionados. Tente remover algum filtro ou escolher uma quantidade menor.");
        return;
      }

      if (questoesFiltradas.length !== quantidade) {
        setMensagemFeedback(`Você solicitou ${quantidade} questões, mas o servidor retornou ${questoesFiltradas.length}. Atualize a disponibilidade e tente novamente. Se continuar, o backend precisa ser atualizado para usar o limite dos filtros.`);
        await getFontesData();
        return;
      }

      // Edição e prévia precisam apenas do ID e do enunciado, o servidor busca o gabarito
      sessionStorage.removeItem('ultimaListaGerada');
      sessionStorage.removeItem('downloadUrls');
      sessionStorage.removeItem('respostas');
      const questoesSerializadas = JSON.stringify(questoesFiltradas.map(questao => ({
        id: questao.id,
        conteudos_questoes: questao.conteudos_questoes,
      })));
      sessionStorage.setItem('questoesFiltradas', questoesSerializadas);
      sessionStorage.setItem('questoesBackup', questoesSerializadas);
      sessionStorage.setItem('nomeLista', nomeLista);
      sessionStorage.setItem('comGabarito', comGabarito);
      sessionStorage.setItem('formatosSelecionados', JSON.stringify(selected));

      console.log("Quantidade de questões = ", quantidade);
      navigate('/edicao');
    } catch (error) {
      console.error("Erro ao filtrar questões: ", error);
      setMensagemFeedback(error.name === 'QuotaExceededError'
        ? 'Esta lista excedeu o espaço disponível no navegador. Reduza a quantidade ou divida a lista usando os filtros.'
        : "Não foi possível conferir as questões. Verifique sua conexão ou tente novamente em alguns instantes.");
    } finally {
      setIsCarregandoQuestoes(false);
    }
  }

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
  const getMateriaData = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/materias`);
      setMateriasData(res.data);
      return res;
    } catch (error) {
      console.log(error);
      return null;
    }
  }, []);

  const getFontesData = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/questoes/disponibilidade`);
      setAvailableQuestions(res.data.questoes);
      setFontesData(res.data.fontes);
      setAvailabilityError(false);
    } catch (error) {
      console.error("Erro ao carregar fontes:", error);
      setAvailabilityError(true);
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const materiasResponse = await getMateriaData();
      const materias = materiasResponse?.data || [];
      await getFontesData();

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
      setMensagemFeedback("Não foi possível carregar os filtros. Atualize a página ou tente novamente mais tarde.");
    }
  }, [getFontesData, getMateriaData]);

  // Executado quando esse componente for inicializado
  useEffect(() => {
    scrollToTop();
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    window.addEventListener('focus', getFontesData);
    return () => window.removeEventListener('focus', getFontesData);
  }, [getFontesData]);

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
        updatedAssuntos[assuntoKey] = shouldSelect && !unavailable('assuntos', assunto.id);

        // Busca subassuntos já carregados no estado
        const subassuntos = subassuntosData[assunto.id] || [];
        if (Array.isArray(subassuntos)) {
          subassuntos.forEach((subassunto) => {
            const subassuntoKey = `${subassunto.id}`;
            updatedSubassuntos[subassuntoKey] = shouldSelect && !unavailable('subassuntos', subassunto.id);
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
    if (assuntosSelecionados[assuntoIndex] === true) return true;
    if (!subassuntos || !Array.isArray(subassuntos) || subassuntos.length === 0) {
      // Se não houver subassuntos, verificamos o estado do assunto diretamente
      const key = `${assuntoIndex}`;
      return assuntosSelecionados[key] === true;
    }

    const disponiveis = subassuntos.filter(sub => !unavailable('subassuntos', sub.id) || subassuntosSelecionados[sub.id]);
    return disponiveis.length > 0 && disponiveis.every((subassunto) =>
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
    const assuntoKey = `${assuntoIndex}`;

    // O assunto precisa representar explicitamente a seleção completa.
    // Assim, marcar o assunto diretamente e marcar todos os seus
    // subassuntos manualmente produzem o mesmo filtro.
    setAssuntosSelecionados((prev) => ({
      ...prev,
      [assuntoKey]: shouldSelect,
    }));

    if (subassuntos.length > 0) {
      // Marca ou desmarca todos os subassuntos
      subassuntos.forEach((subassunto) => {
        const key = `${subassunto.id}`;
        updates[key] = shouldSelect && !unavailable('subassuntos', subassunto.id);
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

  const handleFonteChange = (fonte) => {
    setFontesSelecionadas(prev => ({
      ...prev,
      [fonte]: !prev[fonte]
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
    setQuestoesSemImagens(e.target.checked);
  };

  const handleDecrement = () => {
    setQuantidadeQuestoes(qtd => Math.max(0, qtd - 1));
  };

  const handleIncrement = () => {
    setQuantidadeQuestoes(qtd => Math.min(numQuestoes, qtd + 1));
  };


  return (
    <div className="monte-lista">
      <header>
        <NavbarSimples />
      </header>
      <main className="conteudo-geral">
        <div className='contagem-tag'>{numQuestoes} questões encontradas</div>
        <h1>Monte sua Lista</h1>
        {mensagemFeedback && (
          <p className="feedback-message" role="alert" aria-live="assertive">
            {mensagemFeedback}
          </p>
        )}
        <div className="form">
          {availabilityError && <p className="filter-availability-warning" role="status">Não foi possível atualizar a disponibilidade das questões. <button type="button" onClick={getFontesData}>Tentar novamente</button></p>}
          <label htmlFor='nome-lista'>Nome da lista</label>
          <input
            id='nome-lista'
            type="text"
            value={nomeLista}
            onChange={(e) => setNomeLista(e.target.value)}
          />
          <div
            ref={assuntosRef}
            className={`assuntos ${errors.assuntos ? 'campo-com-erro' : ''}`}
          >
            <div className="assuntos-heading">
              <label id='assuntos-label'>Matérias</label>
              <div className="materias-selection-actions">
                <button type="button" aria-label="Selecionar todas as matérias disponíveis" disabled={availableQuestions === null || materiasData.some(materia => !assuntosData[materia.id]) || Object.values(assuntosData).flat().some(assunto => !subassuntosData[assunto.id])} onClick={() => selecionarMaterias(true)}>Selecionar todas</button>
                <button type="button" aria-label="Limpar seleção de matérias" onClick={() => selecionarMaterias(false)}>Limpar seleção</button>
              </div>
            </div>
            {errors.assuntos && <span id="assuntos-error" className="error-message">Selecione pelo menos um assunto</span>}
            <div id="conteudo">
              {materiasData && materiasData.map((materia, materiaIndex) => (
                <div key={materiaIndex}>
                  <div className="materia-header">
                    <input
                      id={`materia-${materia.id}`}
                      type="checkbox"
                      aria-label={`Selecionar matéria ${materia.nome}`}
                      aria-describedby={errors.assuntos ? 'assuntos-error' : undefined}
                      {...optionProps('materias', materia.id, materiasSelecionadas[materia.id])}
                      checked={materiasSelecionadas[materia.id] === true}
                      onChange={() => toggleMateriaSelection(materia.id, assuntosData[materia.id] || [])}
                    />
                    <span
                      role="button"
                      tabIndex={0}
                      aria-expanded={materiasExpandidas[materia.id] === true}
                      aria-controls={`materia-conteudo-${materia.id}`}
                      onClick={() => toggleMateria(materia.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          toggleMateria(materia.id);
                        }
                      }}
                    >
                      <span className="classification-name">{materia.nome}</span>
                      <span className={`material-symbols-outlined seta-icone${materiasExpandidas[materia.id] ? ' expandido' : ''}`}>chevron_right</span>
                    </span>
                  </div>
                  {materiasExpandidas[materia.id] && (
                    <div id={`materia-conteudo-${materia.id}`} style={{ paddingLeft: "40px" }}>
                      {assuntosData &&
                        Array.isArray(assuntosData[materia.id]) &&
                        assuntosData[materia.id].length > 0 &&
                        assuntosData[materia.id].map((assunto, assuntoIndex) => (
                          <div key={assuntoIndex}>
                            <div className="assunto-header">
                              <input
                                id={`assunto-${assunto.id}`}
                                type="checkbox"
                                aria-label={`Selecionar assunto ${assunto.nome}`}
                                {...optionProps('assuntos', assunto.id, isAssuntoChecked(materia.id, assunto.id, subassuntosData[assunto.id] || []))}
                                checked={isAssuntoChecked(materia.id, assunto.id, subassuntosData[assunto.id] || [])}
                                onChange={() => handleAssuntoCheckboxClick(materia.id, assunto.id, subassuntosData[assunto.id] || [])}
                              />
                              <span
                                role="button"
                                tabIndex={0}
                                aria-expanded={assuntosExpandidos[`${assunto.id}`] === true}
                                aria-controls={`assunto-conteudo-${assunto.id}`}
                                onClick={() => toggleAssunto(materia.id, assunto.id)}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    toggleAssunto(materia.id, assunto.id);
                                  }
                                }}
                              >
                                <span className="classification-name">{assunto.nome}</span>
                                {subassuntosData[assunto.id]?.length > 0 && (
                                  <span className={`material-symbols-outlined seta-icone${assuntosExpandidos[`${assunto.id}`] ? ' expandido' : ''}`}>  chevron_right</span>
                                )}
                              </span>
                            </div>
                            {assuntosExpandidos && assuntosExpandidos[`${assunto.id}`] && (
                              <div id={`assunto-conteudo-${assunto.id}`} style={{ paddingLeft: "40px", fontWeight: "600" }}>
                                {subassuntosData &&
                                  Array.isArray(subassuntosData[assunto.id]) &&
                                  subassuntosData[assunto.id].length > 0 &&
                                  subassuntosData[assunto.id].map((subassunto, subassuntoIndex) => (
                                    <div key={subassuntoIndex}>
                                      <input
                                        id={`subassunto-${subassunto.id}`}
                                        type="checkbox"
                                        aria-label={`Selecionar subassunto ${subassunto.nome}`}
                                        {...optionProps('subassuntos', subassunto.id, subassuntosSelecionados[subassunto.id])}
                                        checked={subassuntosSelecionados[`${subassunto.id}`] === true}
                                        onChange={() => toggleSubassunto(materia.id, assunto.id, subassunto.id)}
                                      />
                                      <label className="subassunto-label" htmlFor={`subassunto-${subassunto.id}`}>{subassunto.nome}</label>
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
          <div
            ref={dificuldadeRef}
            className={`nivel-dificuldade ${errors.dificuldade ? 'campo-com-erro' : ''}`}
          >
            <label id='nivel-dificuldade-label'>Nível de Dificuldade</label>
            {errors.dificuldade && <span id="nivel-dificuldade-error" className="error-message">Selecione pelo menos um nível de dificuldade</span>}
            <div id="conteudo">
              <ul>
                <li>
                  <input
                    id='nivel-dificuldade-facil'
                    type="checkbox"
                    aria-describedby={errors.dificuldade ? 'nivel-dificuldade-error' : undefined}
                    {...optionProps('nivel_dificuldade', 'facil', dificuldades.facil)}
                    checked={dificuldades.facil}
                    onChange={() => handleDificuldadeChange('facil')}
                  />
                  <label htmlFor='nivel-dificuldade-facil'>Fácil</label>
                </li>
                <li>
                  <input
                    id='nivel-dificuldade-medio'
                    type="checkbox"
                    aria-describedby={errors.dificuldade ? 'nivel-dificuldade-error' : undefined}
                    {...optionProps('nivel_dificuldade', 'medio', dificuldades.medio)}
                    checked={dificuldades.medio}
                    onChange={() => handleDificuldadeChange('medio')}
                  />
                  <label htmlFor='nivel-dificuldade-medio'>Médio</label>
                </li>
                <li>
                  <input
                    id='nivel-dificuldade-dificil'
                    type="checkbox"
                    aria-describedby={errors.dificuldade ? 'nivel-dificuldade-error' : undefined}
                    {...optionProps('nivel_dificuldade', 'dificil', dificuldades.dificil)}
                    checked={dificuldades.dificil}
                    onChange={() => handleDificuldadeChange('dificil')}
                  />
                  <label htmlFor='nivel-dificuldade-dificil'>Difícil</label>
                </li>
              </ul>
            </div>
          </div>
          <div
            ref={tipoQuestaoRef}
            className={`tipo-questao ${errors.tipoQuestao ? 'campo-com-erro' : ''}`}
          >
            <label id='tipo-questao-label'>Tipo de Questão</label>
            {errors.tipoQuestao && <span id="tipo-questao-error" className="error-message">Selecione pelo menos um tipo de questão</span>}
            <div id="conteudo">
              <ul>
                <li>
                  <input
                    id='tipo-questao-discursiva'
                    type="checkbox"
                    aria-describedby={errors.tipoQuestao ? 'tipo-questao-error' : undefined}
                    {...optionProps('tipo_resposta', 'discursiva', tiposQuestao.discursiva)}
                    checked={tiposQuestao.discursiva}
                    onChange={() => handleTipoQuestaoChange('discursiva')}
                  />
                  <label htmlFor='tipo-questao-discursiva'>Discursiva</label>
                </li>
                <li>
                  <input
                    id='tipo-questao-objetiva'
                    type="checkbox"
                    aria-describedby={errors.tipoQuestao ? 'tipo-questao-error' : undefined}
                    {...optionProps('tipo_resposta', 'objetiva', tiposQuestao.objetiva)}
                    checked={tiposQuestao.objetiva}
                    onChange={() => handleTipoQuestaoChange('objetiva')}
                  />
                  <label htmlFor='tipo-questao-objetiva'>Objetiva</label>
                </li>
                <li>
                  <input
                    id='tipo-questao-multipla-escolha'
                    type="checkbox"
                    aria-describedby={errors.tipoQuestao ? 'tipo-questao-error' : undefined}
                    {...optionProps('tipo_resposta', 'multipla_escolha', tiposQuestao.multipla_escolha)}
                    checked={tiposQuestao.multipla_escolha}
                    onChange={() => handleTipoQuestaoChange('multipla_escolha')}
                  />
                  <label htmlFor='tipo-questao-multipla-escolha'>Múltipla Escolha</label>
                </li>
                <li>
                  <input
                    id='tipo-questao-v-ou-f'
                    type="checkbox"
                    aria-describedby={errors.tipoQuestao ? 'tipo-questao-error' : undefined}
                    {...optionProps('tipo_resposta', 'v_ou_f', tiposQuestao.v_ou_f)}
                    checked={tiposQuestao.v_ou_f}
                    onChange={() => handleTipoQuestaoChange('v_ou_f')}
                  />
                  <label htmlFor='tipo-questao-v-ou-f'>V ou F (verdadeiro ou falso)</label>
                </li>
              </ul>
            </div>
          </div>
          {fontesData.length > 0 && (
            <div className="fonte-questao">
              <label id='fonte-questao-label'>Fonte</label>
              <div id="conteudo">
                <ul>
                  {fontesData.map((fonte) => {
                    const fonteId = `fonte-questao-${gerarIdSeguro(fonte)}`;

                    return (
                      <li key={fonte}>
                        <input
                          id={fonteId}
                          type="checkbox"
                          {...optionProps('fonte', fonte, fontesSelecionadas[fonte])}
                          checked={fontesSelecionadas[fonte] === true}
                          onChange={() => handleFonteChange(fonte)}
                        />
                        <label htmlFor={fonteId}>{fonte}</label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
          <div className="config-adicional">
            <div
              ref={quantidadeRef}
              className={`qtd-questoes ${errors.quantidade ? 'campo-com-erro' : ''}`}
            >
              <label htmlFor='qtd-questoes'>Quantidade de questões</label>
              <p>Até {numQuestoes} questões disponíveis nos filtros atuais.</p>
              <div className="number-input">
                <div className="input-number">
                  <input
                    id='qtd-questoes'
                    type="number"
                    value={quantidadeQuestoes}
                    min={0}
                    max={numQuestoes}
                    step={1}
                    aria-invalid={errors.quantidade}
                    aria-describedby={[quantidadeQuestoes >= 50 ? 'quantidade-help' : '', errors.quantidade ? 'quantidade-error' : ''].filter(Boolean).join(' ') || undefined}
                    onChange={e => {
                      const value = Number(e.target.value);
                      setQuantidadeQuestoes(Number.isFinite(value) ? Math.min(numQuestoes, Math.max(0, value)) : 0);
                    }}
                  />
                </div>
                <div className="buttons">
                  <button type="button" aria-label="Diminuir quantidade de questões" onClick={handleDecrement}>-</button>
                  <div className="separator" />
                  <button type="button" aria-label="Aumentar quantidade de questões" disabled={quantidadeQuestoes >= numQuestoes} onClick={handleIncrement}>+</button>
                </div>
              </div>
              {errors.quantidade && <span id="quantidade-error" className="error-message">Informe um número inteiro de 1 a {numQuestoes}.</span>}
              {quantidadeQuestoes >= 50 && (
                <p id="quantidade-help" className="quantidade-help" role="status">
                  Com 50 questões ou mais, a geração pode demorar mais, especialmente com imagens e gabarito.
                </p>
              )}
            </div>
            <ul id="opcoes">
              <li>
                <label htmlFor="com-gabarito" className="label-estilizado">
                  <input
                    id='com-gabarito'
                    type="checkbox"
                    checked={comGabarito}
                    onChange={(e) => setGerarcomGabarito(e.target.checked)}
                  />
                  <span>Gerar lista com gabarito</span>
                </label>
              </li>
              <li>
                <label htmlFor="sem-imagem" className="label-estilizado">
                  <input
                    id='sem-imagem'
                    type="checkbox"
                    onChange={handleCheckboxChange}
                    checked={semImagem}
                  />
                  <span>Não quero questões com imagens</span>
                </label>
              </li>
            </ul>
          </div>
          <div
            ref={formatoRef}
            className={`formato-lista ${errors.formato ? 'campo-com-erro' : ''}`}
          >
            <div className='texto-formato-lista'>
              <p>Escolha o formato em que a lista será gerada</p>
              {errors.formato && <span id="formato-lista-error" className="error-message">Selecione pelo menos um formato de arquivo</span>}
            </div>
            <div className='itens-formato-lista'>
              <button
                type="button"
                className={`button ${selected.includes('.pdf') ? 'selected' : ''}`}
                aria-pressed={selected.includes('.pdf')}
                aria-describedby={errors.formato ? 'formato-lista-error' : undefined}
                onClick={() => handleFormatClick('.pdf')}
              >
                .pdf
              </button>
              <button
                type="button"
                className={`button ${selected.includes('.docx') ? 'selected' : ''}`}
                aria-pressed={selected.includes('.docx')}
                aria-describedby={errors.formato ? 'formato-lista-error' : undefined}
                onClick={() => handleFormatClick('.docx')}
              >
                .docx
              </button>
            </div>
          </div>
          {mostrarAvisoIndisponiveis && (
            <dialog
              ref={avisoIndisponiveisRef}
              className="filter-warning-dialog"
              aria-labelledby="filter-warning-title"
              aria-describedby="filter-warning-description"
              onCancel={event => { event.preventDefault(); setMostrarAvisoIndisponiveis(false); }}
            >
              <h2 id="filter-warning-title">Alguns filtros estão sem questões</h2>
              <p id="filter-warning-description">Algumas opções selecionadas não têm questões disponíveis. Revise os filtros ou continue removendo essas opções automaticamente.</p>
              <div className="filter-warning-actions">
                <button type="button" className="filter-warning-back" onClick={() => setMostrarAvisoIndisponiveis(false)}>Revisar filtros</button>
                <button type="button" disabled={isCarregandoQuestoes} onClick={continuarSemIndisponiveis}>Continuar sem essas opções</button>
              </div>
            </dialog>
          )}
          <button
            type="submit"
            onClick={handleFilterQuestions}
            disabled={isCarregandoQuestoes || availableQuestions === null}
            aria-busy={isCarregandoQuestoes}
          >
            {isCarregandoQuestoes ? 'Conferindo...' : 'Conferir questões'}
          </button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
