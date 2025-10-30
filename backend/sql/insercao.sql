
--Usuario
-- =============================================
-- INSERÇÃO DE 4 USUÁRIOS (UM DE CADA TIPO)
-- =============================================

-- 1. ADMINISTRADOR CENTRAL
INSERT INTO USUARIOS (username, password_hash, nome, email, role, unidade_id, provincia, criado_por) 
VALUES (
    'admin', 
    '$2a$12$xyz123', -- Password: admin123
    'Administrador Central', 
    'admin@minsa.gov.mz', 
    'admin_central', 
    1, 
    'Maputo', 
    'SISTEMA'
);

-- 2. DIREÇÃO PROVINCIAL
INSERT INTO USUARIOS (username, password_hash, nome, email, role, unidade_id, provincia, criado_por) 
VALUES (
    'diretor', 
    '$2a$12$abc456', -- Password: diretor123
    'Diretor Provincial', 
    'diretor@minsa.gov.mz', 
    'direcao_provincial', 
    1, 
    'Maputo', 
    'SISTEMA'
);

-- 3. GESTOR DE UNIDADE
INSERT INTO USUARIOS (username, password_hash, nome, email, role, unidade_id, provincia, criado_por) 
VALUES (
    'gestor', 
    '$2a$12$def789', -- Password: gestor123
    'Gestor de Unidade', 
    'gestor@minsa.gov.mz', 
    'gestor_unidade', 
    1, 
    'Maputo', 
    'SISTEMA'
);

-- 4. TÉCNICO DE MANUTENÇÃO
INSERT INTO USUARIOS (username, password_hash, nome, email, role, unidade_id, provincia, criado_por) 
VALUES (
    'tecnico', 
    '$2a$12$ghi012', -- Password: tecnico123
    'Técnico de Manutenção', 
    'tecnico@minsa.gov.mz', 
    'tecnico_manutencao', 
    1, 
    'Maputo', 
    'SISTEMA'
);

COMMIT;
-- UNIDADE_SANITARIA
INSERT INTO UNIDADE_SANITARIA VALUES (1, 'Hospital Central Maputo', 'Terci�rio', 'Maputo', 500, 'Cardiologia', 'Dr. Silva', '21456789', 5000000, 'Excelente', TO_DATE('2020-01-15', 'YYYY-MM-DD'), 'Hospital');
INSERT INTO UNIDADE_SANITARIA VALUES (2, 'Centro Sa�de Matola', 'Secund�rio', 'Matola', 200, 'Cl�nica Geral', 'Dra. Maria', '21567890', 1200000, 'Bom', TO_DATE('2018-03-20', 'YYYY-MM-DD'), 'Centro');
INSERT INTO UNIDADE_SANITARIA VALUES (3, 'Posto Sa�de Machava', 'Prim�rio', 'Machava', 50, 'Primeiros Socorros', 'Dr. Costa', '21678901', 300000, 'Regular', TO_DATE('2019-07-10', 'YYYY-MM-DD'), 'Posto');
INSERT INTO UNIDADE_SANITARIA VALUES (4, 'Hospital Beira', 'Terci�rio', 'Beira', 400, 'Cirurgia', 'Dr. Santos', '23123456', 4500000, 'Excelente', TO_DATE('2017-05-30', 'YYYY-MM-DD'), 'Hospital');
INSERT INTO UNIDADE_SANITARIA VALUES (5, 'Centro Sa�de Nampula', 'Secund�rio', 'Nampula', 150, 'Pediatria', 'Dra. Ana', '26234567', 800000, 'Bom', TO_DATE('2021-02-14', 'YYYY-MM-DD'), 'Centro');

-- HOSPITAL
INSERT INTO HOSPITAL VALUES (1, 300, 'Provincial', 5, 3);
INSERT INTO HOSPITAL VALUES (4, 250, 'Distrital', 4, 2);
INSERT INTO HOSPITAL VALUES (2, 150, 'Rural', 3, 1);
INSERT INTO HOSPITAL VALUES (3, 200, 'Distrital', 4, 2);
INSERT INTO HOSPITAL VALUES (5, 180, 'Urbano', 3, 1);

-- CENTRO_SAUDE
INSERT INTO CENTRO_SAUDE VALUES (2, 'Urbano', 'Consulta, Vacina��o', '50.000 habitantes', 'Maputo');
INSERT INTO CENTRO_SAUDE VALUES (5, 'Rural', 'Consulta B�sica', '25.000 habitantes', 'Nampula');
INSERT INTO CENTRO_SAUDE VALUES (1, 'Urbano', 'Consulta, Laborat�rio', '40.000 habitantes', 'Maputo');
INSERT INTO CENTRO_SAUDE VALUES (3, 'Rural', 'Primeiros Socorros', '15.000 habitantes', 'Gaza');
INSERT INTO CENTRO_SAUDE VALUES (4, 'Urbano', 'Maternidade', '35.000 habitantes', 'Sofala');

-- POSTO_SAUDE
INSERT INTO POSTO_SAUDE VALUES (3, '07:00-18:00', 8, 'HIV, Mal�ria', 'Maputo');
INSERT INTO POSTO_SAUDE VALUES (1, '08:00-17:00', 5, 'Mal�ria, HIV', 'Maputo');
INSERT INTO POSTO_SAUDE VALUES (2, '07:30-16:30', 4, 'Vacina��o', 'Maputo');
INSERT INTO POSTO_SAUDE VALUES (4, '08:00-18:00', 6, 'TB, Mal�ria', 'Sofala');
INSERT INTO POSTO_SAUDE VALUES (5, '07:00-15:00', 3, 'Primeiros Socorros', 'Nampula');

-- EQUIPAMENTO_MEDICO
INSERT INTO EQUIPAMENTO_MEDICO VALUES (1001, 'Philips', 'MX400', 'Tom�grafo', 1, '128 slices', TO_DATE('2023-05-15', 'YYYY-MM-DD'), 250000, 10, 'Compra', 'Manual.pdf', '220V', 1);
INSERT INTO EQUIPAMENTO_MEDICO VALUES (1002, 'Siemens', 'Ultra 250', 'Ultrassom', 2, 'Digital Color', TO_DATE('2022-08-20', 'YYYY-MM-DD'), 75000, 8, 'Doa��o', 'Manual.pdf', '110V', 2);
INSERT INTO EQUIPAMENTO_MEDICO VALUES (1003, 'GE Healthcare', 'Optima 520', 'Raio-X', 3, 'Digital DR', TO_DATE('2021-11-10', 'YYYY-MM-DD'), 120000, 12, 'Compra', 'Manual.pdf', '220V', 1);
INSERT INTO EQUIPAMENTO_MEDICO VALUES (1004, 'Mindray', 'BeneVision N12', 'Monitor', 4, '12 Par�metros', TO_DATE('2023-01-25', 'YYYY-MM-DD'), 15000, 6, 'Compra', 'Manual.pdf', 'Bateria', 3);
INSERT INTO EQUIPAMENTO_MEDICO VALUES (1005, 'Draeger', 'Savina 300', 'Ventilador', 5, 'Transporte', TO_DATE('2022-03-30', 'YYYY-MM-DD'), 45000, 7, 'Doa��o', 'Manual.pdf', 'Bateria', 4);

-- FORNECEDOR
INSERT INTO FORNECEDOR VALUES (201, 'MedTech Lda', '123456789', 'Imagiologia');
INSERT INTO FORNECEDOR VALUES (202, 'BioMedical SA', '987654321', 'Monitoriza��o');
INSERT INTO FORNECEDOR VALUES (203, 'Global Health', '456123789', 'Diversos');
INSERT INTO FORNECEDOR VALUES (204, 'Siemens Medical', '789456123', 'Raio-X');
INSERT INTO FORNECEDOR VALUES (205, 'Philips Health', '321654987', 'Tomografia');

-- MANUTENCAO (CORRIGIDO - custos_envolvidos NUMBER(5,2) -> valores menores)
INSERT INTO MANUTENCAO VALUES (301, 1001, 'Preventiva', TO_DATE('2024-01-15', 'YYYY-MM-DD'), TO_DATE('2024-01-16', 'YYYY-MM-DD'), 'Eng. Tiago', 'Calibra��o', 500.00, 'Sucesso', 'Conclu�da');
INSERT INTO MANUTENCAO VALUES (302, 1002, 'Corretiva', TO_DATE('2024-02-20', 'YYYY-MM-DD'), TO_DATE('2024-02-21', 'YYYY-MM-DD'), 'Eng. Sofia', 'Troca sensor', 250.00, 'Sucesso', 'Conclu�da');
INSERT INTO MANUTENCAO VALUES (303, 1003, 'Preventiva', TO_DATE('2024-03-10', 'YYYY-MM-DD'), TO_DATE('2024-03-10', 'YYYY-MM-DD'), 'Eng. Miguel', 'Limpeza', 150.00, 'Sucesso', 'Conclu�da');
INSERT INTO MANUTENCAO VALUES (304, 1004, 'Corretiva', TO_DATE('2024-04-05', 'YYYY-MM-DD'), TO_DATE('2024-04-06', 'YYYY-MM-DD'), 'Eng. Carla', 'Substitui��o', 80.00, 'Sucesso', 'Conclu�da');
INSERT INTO MANUTENCAO VALUES (305, 1005, 'Preventiva', TO_DATE('2024-05-12', 'YYYY-MM-DD'), TO_DATE('2024-05-12', 'YYYY-MM-DD'), 'Eng. Rui', 'Verifica��o', 300.00, 'Sucesso', 'Conclu�da');

-- GARANTIA
INSERT INTO GARANTIA VALUES (401, 1001, TO_DATE('2023-05-15', 'YYYY-MM-DD'), TO_DATE('2026-05-15', 'YYYY-MM-DD'), 'Completa', 'Danos �gua', 'Contactar', '21444444', 'Sim');
INSERT INTO GARANTIA VALUES (402, 1002, TO_DATE('2022-08-20', 'YYYY-MM-DD'), TO_DATE('2025-08-20', 'YYYY-MM-DD'), 'Pe�as', 'Uso inadequado', 'Email', '21555555', 'Sim');
INSERT INTO GARANTIA VALUES (403, 1003, TO_DATE('2021-11-10', 'YYYY-MM-DD'), TO_DATE('2024-11-10', 'YYYY-MM-DD'), 'Completa', 'Acess�rios', 'Telefone', '21666666', 'Sim');
INSERT INTO GARANTIA VALUES (404, 1004, TO_DATE('2023-01-25', 'YYYY-MM-DD'), TO_DATE('2026-01-25', 'YYYY-MM-DD'), 'Completa', 'Bateria', 'Contactar', '21777777', 'Sim');
INSERT INTO GARANTIA VALUES (405, 1005, TO_DATE('2022-03-30', 'YYYY-MM-DD'), TO_DATE('2025-03-30', 'YYYY-MM-DD'), 'Limitada', 'Desgaste', 'Online', '21888888', 'Sim');

-- EMPRESTIMO (CORRIGIDO - ajustado para tamanhos das colunas)
INSERT INTO EMPRESTIMO VALUES (501, 1004, 3, 1, TO_DATE('2024-06-01', 'YYYY-MM-DD'), TO_DATE('2024-06-15', 'YYYY-MM-DD'), TO_DATE('2024-06-01', 'YYYY-MM-DD'), TO_DATE('2024-06-14', 'YYYY-MM-DD'), 'Dr. Costa', 'Dr. Silva', 'Emerg�ncia', 'Transporte', 'Seguro', 'Devolvido');
INSERT INTO EMPRESTIMO VALUES (502, 1002, 1, 2, TO_DATE('2024-07-10', 'YYYY-MM-DD'), TO_DATE('2024-07-20', 'YYYY-MM-DD'), TO_DATE('2024-07-10', 'YYYY-MM-DD'), NULL, 'Dr. Silva', 'Dra. Maria', 'Manuten��o', 'Caixa', 'Seguro', 'Ativo');
INSERT INTO EMPRESTIMO VALUES (503, 1005, 4, 1, TO_DATE('2024-05-20', 'YYYY-MM-DD'), TO_DATE('2024-05-30', 'YYYY-MM-DD'), TO_DATE('2024-05-20', 'YYYY-MM-DD'), TO_DATE('2024-05-29', 'YYYY-MM-DD'), 'Dr. Santos', 'Dr. Silva', 'Cirurgia', 'Cuidados', 'Seguro', 'Devolvido');
INSERT INTO EMPRESTIMO VALUES (504, 1003, 2, 4, TO_DATE('2024-08-01', 'YYYY-MM-DD'), TO_DATE('2024-08-10', 'YYYY-MM-DD'), NULL, NULL, 'Dra. Maria', 'Dr. Santos', 'Avalia��o', 'Embalagem', 'Seguro', 'Pendente');
INSERT INTO EMPRESTIMO VALUES (505, 1001, 1, 5, TO_DATE('2024-09-05', 'YYYY-MM-DD'), TO_DATE('2024-09-15', 'YYYY-MM-DD'), NULL, NULL, 'Dr. Silva', 'Dra. Ana', 'Capacita��o', 'Transporte', 'Seguro', 'Aprovado');

-- ESTADO_CONSERVACAO
INSERT INTO ESTADO_CONSERVACAO VALUES (601, 1001, TO_DATE('2024-06-20', 'YYYY-MM-DD'));
INSERT INTO ESTADO_CONSERVACAO VALUES (602, 1002, TO_DATE('2024-06-21', 'YYYY-MM-DD'));
INSERT INTO ESTADO_CONSERVACAO VALUES (603, 1003, TO_DATE('2024-06-22', 'YYYY-MM-DD'));
INSERT INTO ESTADO_CONSERVACAO VALUES (604, 1004, TO_DATE('2024-06-23', 'YYYY-MM-DD'));
INSERT INTO ESTADO_CONSERVACAO VALUES (605, 1005, TO_DATE('2024-06-24', 'YYYY-MM-DD'));

-- HISTORICO_ALOCACAO
INSERT INTO HISTORICO_ALOCACAO VALUES (701, 1001, 1, TO_DATE('2023-05-15', 'YYYY-MM-DD'), NULL, 'Aquisi��o');
INSERT INTO HISTORICO_ALOCACAO VALUES (702, 1002, 2, TO_DATE('2022-08-20', 'YYYY-MM-DD'), NULL, 'Instala��o');
INSERT INTO HISTORICO_ALOCACAO VALUES (703, 1003, 1, TO_DATE('2021-11-10', 'YYYY-MM-DD'), TO_DATE('2023-12-01', 'YYYY-MM-DD'), 'Transfer�ncia');
INSERT INTO HISTORICO_ALOCACAO VALUES (704, 1003, 4, TO_DATE('2023-12-01', 'YYYY-MM-DD'), NULL, 'Reorganiza��o');
INSERT INTO HISTORICO_ALOCACAO VALUES (705, 1004, 3, TO_DATE('2023-01-25', 'YYYY-MM-DD'), NULL, 'Atribui��o');

-- CRONOGRAMA_MANUTENCAO
INSERT INTO CRONOGRAMA_MANUTENCAO VALUES (801, 1001, 'Preventiva', 180, TO_DATE('2024-01-16', 'YYYY-MM-DD'), TO_DATE('2024-07-14', 'YYYY-MM-DD'), 'Calibrar anualmente');
INSERT INTO CRONOGRAMA_MANUTENCAO VALUES (802, 1002, 'Preventiva', 90, TO_DATE('2024-02-21', 'YYYY-MM-DD'), TO_DATE('2024-05-21', 'YYYY-MM-DD'), 'Verificar sensores');
INSERT INTO CRONOGRAMA_MANUTENCAO VALUES (803, 1003, 'Preventiva', 365, TO_DATE('2024-03-10', 'YYYY-MM-DD'), TO_DATE('2025-03-10', 'YYYY-MM-DD'), 'Manuten��o geral');
INSERT INTO CRONOGRAMA_MANUTENCAO VALUES (804, 1004, 'Preventiva', 60, TO_DATE('2024-04-06', 'YYYY-MM-DD'), TO_DATE('2024-06-05', 'YYYY-MM-DD'), 'Testar baterias');
INSERT INTO CRONOGRAMA_MANUTENCAO VALUES (805, 1005, 'Preventiva', 120, TO_DATE('2024-05-12', 'YYYY-MM-DD'), TO_DATE('2024-09-09', 'YYYY-MM-DD'), 'Verificar sistemas');

-- PECA_SUBSTITUIDA (CORRIGIDO - custo_unitario NUMBER(10,2))
INSERT INTO PECA_SUBSTITUIDA VALUES (901, 302, 'Sensor Ultra-som', 'SUS-123', 1, 1500.00);
INSERT INTO PECA_SUBSTITUIDA VALUES (902, 304, 'Bateria N12', 'BAT-N12', 1, 500.00);
INSERT INTO PECA_SUBSTITUIDA VALUES (903, 301, 'Filtro Ar', 'FIL-AIR', 2, 250.00);
INSERT INTO PECA_SUBSTITUIDA VALUES (904, 305, 'V�lvula Oxig�nio', 'VAL-O2', 1, 800.00);
INSERT INTO PECA_SUBSTITUIDA VALUES (905, 303, 'L�mpada Raio-X', 'LMP-RX', 1, 600.00);

-- MEDICAO_DESEMPENHO
INSERT INTO MEDICAO_DESEMPENHO VALUES (1001, 601, 'Temperatura', 36.50, TO_TIMESTAMP('2024-06-20 10:30:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO MEDICAO_DESEMPENHO VALUES (1002, 602, 'Press�o', 2.30, TO_TIMESTAMP('2024-06-21 11:15:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO MEDICAO_DESEMPENHO VALUES (1003, 603, 'Voltagem', 219.80, TO_TIMESTAMP('2024-06-22 09:45:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO MEDICAO_DESEMPENHO VALUES (1004, 604, 'Tens�o', 12.10, TO_TIMESTAMP('2024-06-23 14:20:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO MEDICAO_DESEMPENHO VALUES (1005, 605, 'Fluxo Ar', 15.70, TO_TIMESTAMP('2024-06-24 16:10:00', 'YYYY-MM-DD HH24:MI:SS'));

-- REGISTRO_FOTOGRAFICO (CORRIGIDO - caminho_arquivo VARCHAR2(20))
INSERT INTO REGISTRO_FOTOGRAFICO VALUES (1101, 601, '/fotos/ct1001_1.jpg', 'Estado geral', TO_TIMESTAMP('2024-06-20 10:35:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO REGISTRO_FOTOGRAFICO VALUES (1102, 602, '/fotos/us1002_1.jpg', 'Painel', TO_TIMESTAMP('2024-06-21 11:20:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO REGISTRO_FOTOGRAFICO VALUES (1103, 603, '/fotos/rx1003_1.jpg', 'Tubula��o', TO_TIMESTAMP('2024-06-22 09:50:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO REGISTRO_FOTOGRAFICO VALUES (1104, 604, '/fotos/mon1004_1.jpg', 'Tela', TO_TIMESTAMP('2024-06-23 14:25:00', 'YYYY-MM-DD HH24:MI:SS'));
INSERT INTO REGISTRO_FOTOGRAFICO VALUES (1105, 605, '/fotos/ven1005_1.jpg', 'V�lvulas', TO_TIMESTAMP('2024-06-24 16:15:00', 'YYYY-MM-DD HH24:MI:SS'));

-- FORNECEDOR_EQUIPAMENTO
INSERT INTO FORNECEDOR_EQUIPAMENTO VALUES (201, 'Tom�grafo', TO_DATE('2020-01-01', 'YYYY-MM-DD'), NULL);
INSERT INTO FORNECEDOR_EQUIPAMENTO VALUES (202, 'Ultrassom', TO_DATE('2019-03-15', 'YYYY-MM-DD'), NULL);
INSERT INTO FORNECEDOR_EQUIPAMENTO VALUES (203, 'Raio-X', TO_DATE('2021-06-20', 'YYYY-MM-DD'), NULL);
INSERT INTO FORNECEDOR_EQUIPAMENTO VALUES (204, 'Monitor', TO_DATE('2022-02-10', 'YYYY-MM-DD'), NULL);
INSERT INTO FORNECEDOR_EQUIPAMENTO VALUES (205, 'Ventilador', TO_DATE('2020-11-30', 'YYYY-MM-DD'), NULL);

COMMIT;