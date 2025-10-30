-- Tabela de Usuários
CREATE TABLE USUARIOS (
    id NUMBER(10) PRIMARY KEY,
    username VARCHAR2(50) UNIQUE NOT NULL,
    password_hash VARCHAR2(255) NOT NULL,
    nome VARCHAR2(100) NOT NULL,
    email VARCHAR2(100),
    role VARCHAR2(30) NOT NULL,
    unidade_id NUMBER(10),
    provincia VARCHAR2(50),
    ativo CHAR(1) DEFAULT 'S',
    ultimo_login DATE,
    data_criacao DATE DEFAULT SYSDATE,
    criado_por VARCHAR2(50),
    data_actualizacao DATE,
    actualizado_por VARCHAR2(50),
    FOREIGN KEY (unidade_id) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);


CREATE TABLE UNIDADE_SANITARIA (
    codigo_unidade NUMBER(10) PRIMARY KEY,
    nome VARCHAR2(30) NOT NULL,
    nivel VARCHAR2(20) NOT NULL,
    localizacao_geografica VARCHAR2(50),
    capacidade_atendimento NUMBER(10),
    especialidades_disponivel VARCHAR2(30),
    diretor_responsavel VARCHAR2(30),
    dados_contacto VARCHAR2(30),
    orcamento_anual NUMBER(20,2),
    classificacao_desempenho VARCHAR2(20),
    data_criacao DATE,
    tipo_unidade VARCHAR2(20)
);

CREATE TABLE HOSPITAL (
    codigo_unidade NUMBER(10) PRIMARY KEY,
    capacidade_internamento NUMBER(10),
    classificacao_hospital VARCHAR2(10),
    especialidade_medica NUMBER(10),
    bloco_operatorio NUMBER(10),
    FOREIGN KEY (codigo_unidade) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);

CREATE TABLE CENTRO_SAUDE (
    codigo_unidade NUMBER(10) PRIMARY KEY,
    tipo_centro VARCHAR2(10),
    servicos_basicos VARCHAR2(20),
    area_cobertura_populacional VARCHAR2(20),
    direcao_provincial VARCHAR2(10),
    FOREIGN KEY (codigo_unidade) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);

CREATE TABLE POSTO_SAUDE (
    codigo_unidade NUMBER(10) PRIMARY KEY,
    horario_funcionamento VARCHAR2(20),
    numero_tecnicos NUMBER(5),
    programas_saude VARCHAR2(20),
    direcao_provincial VARCHAR2(10),
    FOREIGN KEY (codigo_unidade) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);

CREATE TABLE EQUIPAMENTO_MEDICO (
    numero_serie NUMBER(10) PRIMARY KEY,
    marca VARCHAR2(20) NOT NULL,
    modelo VARCHAR2(20) NOT NULL,
    tipo_equipamento VARCHAR2(20),
    funcao_clinica NUMBER(10),
    especificacoes_tecnicas VARCHAR2(20),
    data_aquisicao DATE,
    valor_compra NUMBER(15,2),
    vida_util_esperada NUMBER(10),
    origem VARCHAR2(20),
    documentacao_tecnica VARCHAR2(20),
    requisitos_instalacao VARCHAR2(20),
    codigo_unidade_atual NUMBER(10)
);

CREATE TABLE FORNECEDOR (
    id_fornecedor NUMBER(10) PRIMARY KEY,
    nome_empresa VARCHAR2(20) NOT NULL,
    nuit VARCHAR2(10),
    especialidade_tecnica VARCHAR2(20)
);

CREATE TABLE MANUTENCAO (
    id_manutencao NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    tipo_manutencao VARCHAR2(20),
    data_programada DATE,
    data_execucao DATE,
    tecnico_responsavel VARCHAR2(20),
    descricao_servico VARCHAR2(20),
    custos_envolvidos NUMBER(5,2),
    resultado_intervencao VARCHAR2(20),
    status_manutencao VARCHAR2(20),
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie)
);

CREATE TABLE GARANTIA (
    id_garantia NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    data_inicio DATE,
    data_fim DATE,
    cobertura_especifica VARCHAR2(20),
    exclusoes VARCHAR2(20),
    procedimento_acionamento VARCHAR2(20),
    contacto_garantidor VARCHAR2(20),
    ativa VARCHAR2(10),
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie)
);

CREATE TABLE EMPRESTIMO (
    id_emprestimo NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    unidade_solicitante NUMBER(10) NOT NULL,
    unidade_cedente NUMBER(10) NOT NULL,
    data_inicio_prev DATE,
    data_fim_prev DATE,
    data_inicio_real DATE,
    data_fim_real DATE,
    responsavel_solicitacao VARCHAR2(20),
    aprovador VARCHAR2(20),
    motivo_necessidade VARCHAR2(20),
    condicoes_transporte VARCHAR2(20),
    seguro_aplicavel VARCHAR2(20),
    status_emprestimo VARCHAR2(20),
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie),
    FOREIGN KEY (unidade_solicitante) REFERENCES UNIDADE_SANITARIA(codigo_unidade),
    FOREIGN KEY (unidade_cedente) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);

CREATE TABLE ESTADO_CONSERVACAO (
    id_estado NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    data_avaliacao DATE,
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie)
);

CREATE TABLE HISTORICO_ALOCACAO (
    id_alocacao NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    codigo_unidade NUMBER(10) NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE,
    motivo_transferencia VARCHAR2(20),
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie),
    FOREIGN KEY (codigo_unidade) REFERENCES UNIDADE_SANITARIA(codigo_unidade)
);

CREATE TABLE CRONOGRAMA_MANUTENCAO (
    id_cronograma NUMBER(10) PRIMARY KEY,
    num_serie_equipamento NUMBER(10) NOT NULL,
    tipo_manutencao VARCHAR2(20),
    periodicidade_dias NUMBER(5),
    ultima_execucao DATE,
    proxima_execucao DATE,
    recomendacao_fabricante VARCHAR2(40),
    FOREIGN KEY (num_serie_equipamento) REFERENCES EQUIPAMENTO_MEDICO(numero_serie)
);

CREATE TABLE PECA_SUBSTITUIDA (
    id_peca NUMBER(10) PRIMARY KEY,
    id_manutencao NUMBER(10) NOT NULL,
    nome_peca VARCHAR2(20),
    codigo_peca VARCHAR2(10),
    quantidade NUMBER(5),
    custo_unitario NUMBER(10,2),
    FOREIGN KEY (id_manutencao) REFERENCES MANUTENCAO(id_manutencao)
);

CREATE TABLE MEDICAO_DESEMPENHO (
    id_medicao NUMBER(10) PRIMARY KEY,
    id_estado NUMBER(10) NOT NULL,
    tipo_medicao VARCHAR2(30),
    valor_medicao NUMBER(10,2),
    data_hora_medicao TIMESTAMP,
    FOREIGN KEY (id_estado) REFERENCES ESTADO_CONSERVACAO(id_estado)
);

CREATE TABLE REGISTRO_FOTOGRAFICO (
    id_registro NUMBER(10) PRIMARY KEY,
    id_estado NUMBER(10) NOT NULL,
    caminho_arquivo VARCHAR2(20),
    descricao_foto VARCHAR2(30),
    data_hora_foto TIMESTAMP,
    FOREIGN KEY (id_estado) REFERENCES ESTADO_CONSERVACAO(id_estado)
);

CREATE TABLE FORNECEDOR_EQUIPAMENTO (
    id_fornecedor NUMBER(10),
    tipo_equipamento VARCHAR2(20),
    data_inicio_fornecimento DATE,
    data_fim_fornecimento DATE,
    PRIMARY KEY (id_fornecedor, tipo_equipamento),
    FOREIGN KEY (id_fornecedor) REFERENCES FORNECEDOR(id_fornecedor)
);