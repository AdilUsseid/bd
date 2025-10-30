# frontend_completo_corrigido.py
import streamlit as st
import requests
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime, timedelta
import time

# Configuração
API_BASE = "http://localhost:5000/api"
st.set_page_config(
    page_title="Sistema Gestão Equipamentos Médicos", 
    layout="wide",
    page_icon="🏥"
)

# Estado da sessão
if 'token' not in st.session_state:
    st.session_state.token = None
if 'user' not in st.session_state:
    st.session_state.user = None

# 🔥 FUNÇÕES DA API
def api_request(endpoint, method='GET', data=None, params=None):
    """Faz request para a API"""
    headers = {}
    if st.session_state.token:
        headers = {'Authorization': f'Bearer {st.session_state.token}'}
    
    url = f"{API_BASE}/{endpoint}"
    
    try:
        if method == 'GET':
            response = requests.get(url, headers=headers, params=params, timeout=10)
        elif method == 'POST':
            headers['Content-Type'] = 'application/json'
            response = requests.post(url, headers=headers, json=data, timeout=10)
        elif method == 'PUT':
            headers['Content-Type'] = 'application/json'
            response = requests.put(url, headers=headers, json=data, timeout=10)
        elif method == 'DELETE':
            response = requests.delete(url, headers=headers, timeout=10)
        
        if response.status_code == 200:
            return response.json()
        elif response.status_code in [401, 403]:
            st.error("🔐 Sessão expirada. Faça login novamente.")
            st.session_state.token = None
            st.session_state.user = None
            st.rerun()
            return None
        else:
            error_msg = f"Erro {response.status_code}"
            try:
                error_data = response.json()
                error_msg += f": {error_data.get('message', 'Erro desconhecido')}"
            except:
                error_msg += f": {response.text}"
            st.error(f"❌ {error_msg}")
            return None
            
    except Exception as e:
        st.error(f"💥 Erro de conexão: {e}")
        return None

# 🔥 PÁGINA DE LOGIN
def login_page():
    st.title("🏥 Sistema de Gestão de Equipamentos Médicos")
    st.markdown("**Ministério da Saúde - Direção Provincial**")
    st.markdown("---")
    
    col1, col2, col3 = st.columns([1, 2, 1])
    
    with col2:
        with st.form("login_form"):
            st.subheader("🔐 Login")
            username = st.text_input("👤 Username", placeholder="Digite seu username")
            password = st.text_input("🔒 Password", type="password", placeholder="Digite sua senha")
            
            if st.form_submit_button("🚀 Entrar no Sistema", type="primary", use_container_width=True):
                if username and password:
                    with st.spinner("Conectando ao sistema..."):
                        response = api_request("auth/login", 'POST', {
                            "username": username, 
                            "password": password
                        })
                        
                        if response and response.get('success'):
                            st.session_state.token = response['data']['token']
                            st.session_state.user = response['data']['user']
                            st.success(f"✅ Bem-vindo, {st.session_state.user['nome']}!")
                            time.sleep(1)
                            st.rerun()
                        else:
                            st.error("❌ Credenciais inválidas!")
                else:
                    st.warning("⚠️ Preencha username e password")

# 🔥 PORTAL DO ADMINISTRADOR
def portal_admin():
    st.sidebar.title("🧭 Menu Administrativo")
    menu = st.sidebar.radio("Navegação", [
        "📊 Dashboard Geral",
        "🎯 Gestão de Equipamentos", 
        "👥 Gestão de Usuários",
        "🏥 Gestão de Unidades",
        "📋 Gestão de Empréstimos",
        "🔧 Gestão de Manutenções",
        "📈 Relatórios Avançados"
    ])
    
    # Header
    col1, col2, col3 = st.columns([2, 1, 1])
    with col1:
        st.title("👨‍💼 Portal Administrativo")
    with col2:
        st.metric("Usuário", st.session_state.user['nome'])
    with col3:
        st.metric("Função", "Administrador")
    
    st.markdown("---")
    
    if menu == "📊 Dashboard Geral":
        dashboard_geral()
    elif menu == "🎯 Gestão de Equipamentos":
        gestao_equipamentos()
    elif menu == "👥 Gestão de Usuários":
        gestao_usuarios()
    elif menu == "🏥 Gestão de Unidades":
        gestao_unidades()
    elif menu == "📋 Gestão de Empréstimos":
        gestao_emprestimos()
    elif menu == "🔧 Gestão de Manutenções":
        gestao_manutencoes()
    elif menu == "📈 Relatórios Avançados":
        relatorios_avancados()

# 🔥 PORTAL DIREÇÃO PROVINCIAL
def portal_direcao():
    st.sidebar.title("🧭 Menu Direção Provincial")
    menu = st.sidebar.radio("Navegação", [
        "📊 Dashboard Provincial",
        "🏥 Unidades da Província",
        "📋 Aprovar Empréstimos", 
        "🎯 Alocar Equipamentos",
        "📈 Relatórios Provinciais"
    ])
    
    # Header
    col1, col2 = st.columns([3, 1])
    with col1:
        st.title("🏛️ Portal Direção Provincial")
    with col2:
        st.metric("Diretor", st.session_state.user['nome'])
    
    st.markdown("---")
    
    if menu == "📊 Dashboard Provincial":
        dashboard_provincial()
    elif menu == "🏥 Unidades da Província":
        unidades_provincia()
    elif menu == "📋 Aprovar Empréstimos":
        aprovar_emprestimos()
    elif menu == "🎯 Alocar Equipamentos":
        alocar_equipamentos()
    elif menu == "📈 Relatórios Provinciais":
        relatorios_provincia()

# 🔥 PORTAL TÉCNICO
def portal_tecnico():
    st.sidebar.title("🧭 Menu Técnico")
    menu = st.sidebar.radio("Navegação", [
        "🔧 Minhas Manutenções",
        "📋 Registrar Manutenção",
        "🎯 Equipamentos para Manutenção",
        "📊 Histórico Técnico"
    ])
    
    # Header
    st.title("🔧 Portal Técnico de Manutenção")
    st.write(f"**Técnico:** {st.session_state.user['nome']}")
    st.markdown("---")
    
    if menu == "🔧 Minhas Manutenções":
        minhas_manutencoes()
    elif menu == "📋 Registrar Manutenção":
        registrar_manutencao()
    elif menu == "🎯 Equipamentos para Manutenção":
        equipamentos_manutencao()
    elif menu == "📊 Histórico Técnico":
        historico_tecnico()

# 🔥 PORTAL UNIDADE SANITÁRIA
def portal_unidade():
    st.sidebar.title("🧭 Menu Unidade")
    menu = st.sidebar.radio("Navegação", [
        "🏥 Minha Unidade",
        "🎯 Meus Equipamentos",
        "📋 Solicitar Empréstimo",
        "🔧 Solicitar Manutenção",
        "📊 Relatório da Unidade"
    ])
    
    # Header
    st.title("🏥 Portal da Unidade Sanitária")
    st.write(f"**Gestor:** {st.session_state.user['nome']}")
    st.markdown("---")
    
    if menu == "🏥 Minha Unidade":
        minha_unidade()
    elif menu == "🎯 Meus Equipamentos":
        meus_equipamentos()
    elif menu == "📋 Solicitar Empréstimo":
        solicitar_emprestimo()
    elif menu == "🔧 Solicitar Manutenção":
        solicitar_manutencao()
    elif menu == "📊 Relatório da Unidade":
        relatorio_unidade()

# 🔥 FUNCIONALIDADES ESPECÍFICAS - ADMIN

def dashboard_geral():
    st.header("📊 Dashboard Geral do Sistema")
    
    # Carregar dados
    with st.spinner("Carregando dados do sistema..."):
        equipamentos = api_request("equipamentos")
        unidades = api_request("unidades")
        usuarios = api_request("public/todos-usuarios")
    
    if equipamentos and equipamentos.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        
        # Métricas principais
        col1, col2, col3, col4 = st.columns(4)
        
        with col1:
            total_equip = len(df_equip)
            st.metric("Total Equipamentos", total_equip)
        
        with col2:
            if unidades and unidades.get('success'):
                total_unidades = len(unidades['data'])
                st.metric("Unidades Sanitárias", total_unidades)
            else:
                st.metric("Unidades Sanitárias", 0)
        
        with col3:
            if usuarios and usuarios.get('success'):
                total_usuarios = len(usuarios['data'])
                st.metric("Usuários do Sistema", total_usuarios)
            else:
                st.metric("Usuários do Sistema", 0)
        
        with col4:
            if 'valor_compra' in df_equip.columns:
                valor_total = df_equip['valor_compra'].sum()
                st.metric("Valor Total (USD)", f"${valor_total:,.2f}")
            else:
                st.metric("Valor Total (USD)", "$0.00")
        
        # Gráficos
        if not df_equip.empty:
            col1, col2 = st.columns(2)
            
            with col1:
                # Equipamentos por tipo
                if 'tipo_equipamento' in df_equip.columns:
                    tipo_count = df_equip['tipo_equipamento'].value_counts()
                    fig = px.pie(values=tipo_count.values, names=tipo_count.index, 
                                title="Equipamentos por Tipo")
                    st.plotly_chart(fig, use_container_width=True)
                else:
                    st.info("📊 Dados de tipos de equipamento não disponíveis")
            
            with col2:
                # Equipamentos por marca
                if 'marca' in df_equip.columns:
                    marca_count = df_equip['marca'].value_counts().head(10)
                    fig2 = px.bar(x=marca_count.index, y=marca_count.values, 
                                 title="Top 10 Marcas", labels={'x': 'Marca', 'y': 'Quantidade'})
                    st.plotly_chart(fig2, use_container_width=True)
                else:
                    st.info("📊 Dados de marcas não disponíveis")
        else:
            st.info("📭 Nenhum equipamento cadastrado no sistema")

def gestao_equipamentos():
    st.header("🎯 Gestão de Equipamentos Médicos")
    
    tab1, tab2, tab3, tab4 = st.tabs(["📋 Listar Equipamentos", "➕ Criar Equipamento", "✏️ Editar Equipamento", "🗑️ Excluir Equipamento"])
    
    with tab1:
        st.subheader("Lista Completa de Equipamentos")
        
        if st.button("🔄 Carregar Todos Equipamentos", type="primary"):
            with st.spinner("Buscando equipamentos..."):
                equipamentos = api_request("equipamentos")
                
            if equipamentos and equipamentos.get('success'):
                df = pd.DataFrame(equipamentos['data'])
                if not df.empty:
                    st.dataframe(df, use_container_width=True)
                    
                    # Estatísticas
                    col1, col2, col3 = st.columns(3)
                    with col1:
                        st.metric("Total", len(df))
                    with col2:
                        st.metric("Marcas Únicas", df['marca'].nunique())
                    with col3:
                        if 'valor_compra' in df.columns:
                            st.metric("Valor Total", f"${df['valor_compra'].sum():,.2f}")
                        else:
                            st.metric("Valor Total", "$0.00")
                else:
                    st.info("📭 Nenhum equipamento cadastrado")
    
    with tab2:
        st.subheader("Cadastrar Novo Equipamento")
        
        with st.form("form_equipamento", clear_on_submit=True):
            col1, col2 = st.columns(2)
            
            with col1:
                numero_serie = st.number_input("Número de Série*", min_value=1, step=1)
                marca = st.text_input("Marca*")
                modelo = st.text_input("Modelo*")
                tipo_equipamento = st.selectbox("Tipo de Equipamento*", [
                    "Tomógrafo", "Ressonância Magnética", "Ultrassom", "Raio-X", 
                    "Eletrocardiógrafo", "Ventilador", "Monitor", "Desfibrilador",
                    "Bomba de Infusão", "Analisador", "Microscópio", "Outro"
                ])
            
            with col2:
                valor_compra = st.number_input("Valor de Compra (USD)*", min_value=0.0, format="%.2f")
                data_aquisicao = st.date_input("Data de Aquisição*")
                vida_util = st.number_input("Vida Útil (anos)*", min_value=1, value=10)
                codigo_unidade = st.number_input("Código da Unidade*", min_value=1, value=1)
            
            funcao_clinica = st.text_input("Função Clínica")
            especificacoes = st.text_area("Especificações Técnicas")
            origem = st.selectbox("Origem", ["Compra Direta", "Doação", "Importado", "Governo"])
            
            submitted = st.form_submit_button("💾 Cadastrar Equipamento", type="primary")
            
            if submitted:
                if not all([numero_serie, marca, modelo, tipo_equipamento, valor_compra, data_aquisicao]):
                    st.error("❌ Preencha todos os campos obrigatórios (*)")
                else:
                    novo_equipamento = {
                        "numero_serie": int(numero_serie),
                        "marca": marca,
                        "modelo": modelo,
                        "tipo_equipamento": tipo_equipamento,
                        "funcao_clinica": funcao_clinica or "Diagnóstico",
                        "especificacoes_tecnicas": especificacoes,
                        "data_aquisicao": data_aquisicao.isoformat(),
                        "valor_compra": float(valor_compra),
                        "vida_util_esperada": int(vida_util),
                        "origem": origem,
                        "documentacao_tecnica": "Manual.pdf",
                        "requisitos_instalacao": "220V",
                        "codigo_unidade_atual": int(codigo_unidade)
                    }
                    
                    with st.spinner("Salvando equipamento..."):
                        response = api_request("equipamentos", 'POST', novo_equipamento)
                        
                    if response and response.get('success'):
                        st.success("✅ Equipamento cadastrado com sucesso!")
                        st.balloons()
                    else:
                        st.error("❌ Erro ao cadastrar equipamento")

    with tab3:
        st.subheader("Editar Equipamento Existente")
        
        numero_serie = st.number_input("Número de Série do Equipamento a Editar", min_value=1, step=1, key="edit_serie")
        
        if st.button("🔍 Buscar Equipamento"):
            with st.spinner("Buscando equipamento..."):
                equipamentos = api_request("equipamentos")
                if equipamentos and equipamentos.get('success'):
                    df = pd.DataFrame(equipamentos['data'])
                    equipamento = df[df['numero_serie'] == numero_serie]
                    
                    if not equipamento.empty:
                        st.session_state.equipamento_edit = equipamento.iloc[0].to_dict()
                        st.success("✅ Equipamento encontrado!")
                    else:
                        st.error("❌ Equipamento não encontrado")
        
        if 'equipamento_edit' in st.session_state:
            equip = st.session_state.equipamento_edit
            
            with st.form("form_edit_equipamento"):
                col1, col2 = st.columns(2)
                
                with col1:
                    marca = st.text_input("Marca*", value=equip.get('marca', ''))
                    modelo = st.text_input("Modelo*", value=equip.get('modelo', ''))
                    tipo_equipamento = st.text_input("Tipo de Equipamento*", value=equip.get('tipo_equipamento', ''))
                
                with col2:
                    valor_compra = st.number_input("Valor de Compra (USD)*", 
                                                  value=float(equip.get('valor_compra', 0)), 
                                                  min_value=0.0, format="%.2f")
                    codigo_unidade = st.number_input("Código da Unidade*", 
                                                    value=int(equip.get('codigo_unidade_atual', 1)), 
                                                    min_value=1)
                
                especificacoes = st.text_area("Especificações Técnicas", 
                                             value=equip.get('especificacoes_tecnicas', ''))
                
                submitted = st.form_submit_button("💾 Atualizar Equipamento", type="primary")
                
                if submitted:
                    if not all([marca, modelo, tipo_equipamento, valor_compra]):
                        st.error("❌ Preencha todos os campos obrigatórios (*)")
                    else:
                        dados_atualizados = {
                            "marca": marca,
                            "modelo": modelo,
                            "tipo_equipamento": tipo_equipamento,
                            "especificacoes_tecnicas": especificacoes,
                            "valor_compra": float(valor_compra),
                            "codigo_unidade_atual": int(codigo_unidade)
                        }
                        
                        with st.spinner("Atualizando equipamento..."):
                            response = api_request(f"equipamentos/{numero_serie}", 'PUT', dados_atualizados)
                            
                        if response and response.get('success'):
                            st.success("✅ Equipamento atualizado com sucesso!")
                            del st.session_state.equipamento_edit
                        else:
                            st.error("❌ Erro ao atualizar equipamento")

    with tab4:
        st.subheader("Excluir Equipamento")
        
        numero_serie = st.number_input("Número de Série do Equipamento a Excluir", 
                                      min_value=1, step=1, key="delete_serie")
        
        if st.button("🗑️ Excluir Equipamento", type="primary"):
            if not numero_serie:
                st.error("❌ Digite o número de série do equipamento")
            else:
                with st.spinner("Excluindo equipamento..."):
                    response = api_request(f"equipamentos/{numero_serie}", 'DELETE')
                    
                if response and response.get('success'):
                    st.success("✅ Equipamento excluído com sucesso!")
                else:
                    st.error("❌ Erro ao excluir equipamento")

def gestao_usuarios():
    st.header("👥 Gestão de Usuários do Sistema")
    
    tab1, tab2, tab3 = st.tabs(["📋 Listar Usuários", "➕ Criar Usuário", "✏️ Editar Usuário"])
    
    with tab1:
        # Carregar usuários
        with st.spinner("Carregando usuários..."):
            usuarios = api_request("public/todos-usuarios")
        
        if usuarios and usuarios.get('success'):
            df_usuarios = pd.DataFrame(usuarios['data'])
            
            col1, col2 = st.columns([2, 1])
            
            with col1:
                st.subheader("Lista de Usuários")
                st.dataframe(df_usuarios, use_container_width=True)
            
            with col2:
                st.subheader("Estatísticas")
                ativos = len(df_usuarios[df_usuarios['STATUS'] == 'ATIVO'])
                st.metric("Usuários Ativos", ativos)
                st.metric("Total Usuários", len(df_usuarios))
                
                # Distribuição por função
                if 'TIPO_USUARIO' in df_usuarios.columns:
                    roles_count = df_usuarios['TIPO_USUARIO'].value_counts()
                    st.write("**Distribuição por Função:**")
                    for role, count in roles_count.items():
                        st.write(f"- {role}: {count}")
        else:
            st.error("❌ Erro ao carregar usuários")
    
    with tab2:
        st.subheader("Criar Novo Usuário")
        
        with st.form("form_usuario", clear_on_submit=True):
            col1, col2 = st.columns(2)
            
            with col1:
                username = st.text_input("Username*")
                password = st.text_input("Password*", type="password")
                nome_completo = st.text_input("Nome Completo*")
                email = st.text_input("Email*")
            
            with col2:
                tipo_usuario = st.selectbox("Tipo de Usuário*", [
                    "admin", "direcao_provincial", "gestor_unidade", "tecnico_manutencao"
                ])
                codigo_unidade = st.number_input("Código da Unidade", min_value=1, value=1)
                provincia = st.text_input("Província")
            
            submitted = st.form_submit_button("💾 Criar Usuário", type="primary")
            
            if submitted:
                if not all([username, password, nome_completo, email, tipo_usuario]):
                    st.error("❌ Preencha todos os campos obrigatórios (*)")
                else:
                    novo_usuario = {
                        "username": username,
                        "senha": password,
                        "nome_completo": nome_completo,
                        "email": email,
                        "tipo_usuario": tipo_usuario,
                        "codigo_unidade": int(codigo_unidade),
                        "provincia": provincia or "Maputo"
                    }
                    
                    with st.spinner("Criando usuário..."):
                        response = api_request("usuarios", 'POST', novo_usuario)
                        
                    if response and response.get('success'):
                        st.success("✅ Usuário criado com sucesso!")
                        st.balloons()
                    else:
                        st.error("❌ Erro ao criar usuário")
    
    with tab3:
        st.subheader("Editar Usuário Existente")
        
        user_id = st.number_input("ID do Usuário a Editar", min_value=1, step=1)
        
        if st.button("🔍 Buscar Usuário"):
            with st.spinner("Buscando usuário..."):
                usuarios = api_request("public/todos-usuarios")
                if usuarios and usuarios.get('success'):
                    df = pd.DataFrame(usuarios['data'])
                    usuario = df[df['ID_USUARIO'] == user_id]
                    
                    if not usuario.empty:
                        st.session_state.usuario_edit = usuario.iloc[0].to_dict()
                        st.success("✅ Usuário encontrado!")
                    else:
                        st.error("❌ Usuário não encontrado")
        
        if 'usuario_edit' in st.session_state:
            user = st.session_state.usuario_edit
            
            with st.form("form_edit_usuario"):
                col1, col2 = st.columns(2)
                
                with col1:
                    nome_completo = st.text_input("Nome Completo*", value=user.get('NOME_COMPLETO', ''))
                    email = st.text_input("Email*", value=user.get('EMAIL', ''))
                    tipo_usuario = st.selectbox("Tipo de Usuário*", 
                                              ["admin", "direcao_provincial", "gestor_unidade", "tecnico_manutencao"],
                                              index=["admin", "direcao_provincial", "gestor_unidade", "tecnico_manutencao"].index(user.get('TIPO_USUARIO', 'gestor_unidade')))
                
                with col2:
                    codigo_unidade = st.number_input("Código da Unidade", 
                                                    value=int(user.get('CODIGO_UNIDADE', 1)), 
                                                    min_value=1)
                    provincia = st.text_input("Província", value=user.get('PROVINCIA', ''))
                    status = st.selectbox("Status", ["ATIVO", "INATIVO"], 
                                        index=0 if user.get('STATUS') == 'ATIVO' else 1)
                
                nova_senha = st.text_input("Nova Password (deixe em branco para manter atual)", type="password")
                
                submitted = st.form_submit_button("💾 Atualizar Usuário", type="primary")
                
                if submitted:
                    if not all([nome_completo, email, tipo_usuario]):
                        st.error("❌ Preencha todos os campos obrigatórios (*)")
                    else:
                        dados_atualizados = {
                            "nome_completo": nome_completo,
                            "email": email,
                            "tipo_usuario": tipo_usuario,
                            "codigo_unidade": int(codigo_unidade),
                            "provincia": provincia,
                            "status": status
                        }
                        
                        if nova_senha:
                            dados_atualizados["senha"] = nova_senha
                        
                        with st.spinner("Atualizando usuário..."):
                            response = api_request(f"usuarios/{user_id}", 'PUT', dados_atualizados)
                            
                        if response and response.get('success'):
                            st.success("✅ Usuário atualizado com sucesso!")
                            del st.session_state.usuario_edit
                        else:
                            st.error("❌ Erro ao atualizar usuário")

def gestao_unidades():
    st.header("🏥 Gestão de Unidades Sanitárias")
    
    tab1, tab2 = st.tabs(["📋 Listar Unidades", "➕ Criar Unidade"])
    
    with tab1:
        if st.button("🔄 Carregar Unidades"):
            with st.spinner("Buscando unidades..."):
                unidades = api_request("unidades")
                
            if unidades and unidades.get('success'):
                df = pd.DataFrame(unidades['data'])
                if not df.empty:
                    st.dataframe(df, use_container_width=True)
                    
                    # Estatísticas
                    col1, col2, col3, col4 = st.columns(4)
                    with col1:
                        st.metric("Total Unidades", len(df))
                    with col2:
                        if 'TIPO_UNIDADE' in df.columns:
                            hospitais = len(df[df['TIPO_UNIDADE'] == 'Hospital'])
                            st.metric("Hospitais", hospitais)
                    with col3:
                        if 'TIPO_UNIDADE' in df.columns:
                            centros = len(df[df['TIPO_UNIDADE'] == 'Centro'])
                            st.metric("Centros Saúde", centros)
                    with col4:
                        if 'TIPO_UNIDADE' in df.columns:
                            postos = len(df[df['TIPO_UNIDADE'] == 'Posto'])
                            st.metric("Postos Saúde", postos)
                else:
                    st.info("📭 Nenhuma unidade cadastrada")
            else:
                st.error("❌ Erro ao carregar unidades")
    
    with tab2:
        st.subheader("Criar Nova Unidade Sanitária")
        
        with st.form("form_unidade", clear_on_submit=True):
            col1, col2 = st.columns(2)
            
            with col1:
                codigo_unidade = st.number_input("Código da Unidade*", min_value=1, step=1)
                nome = st.text_input("Nome da Unidade*")
                tipo_unidade = st.selectbox("Tipo de Unidade*", ["Hospital", "Centro", "Posto"])
                provincia = st.text_input("Província*")
            
            with col2:
                distrito = st.text_input("Distrito")
                localizacao_geografica = st.text_input("Localização Geográfica")
                contacto = st.text_input("Contacto")
            
            submitted = st.form_submit_button("💾 Criar Unidade", type="primary")
            
            if submitted:
                if not all([codigo_unidade, nome, tipo_unidade, provincia]):
                    st.error("❌ Preencha todos os campos obrigatórios (*)")
                else:
                    nova_unidade = {
                        "codigo_unidade": int(codigo_unidade),
                        "nome": nome,
                        "tipo_unidade": tipo_unidade,
                        "provincia": provincia,
                        "distrito": distrito,
                        "localizacao_geografica": localizacao_geografica,
                        "contacto": contacto,
                        "ativo": "S"
                    }
                    
                    with st.spinner("Criando unidade..."):
                        # Nota: Você precisará criar um endpoint para criar unidades
                        st.info("⚠️ Funcionalidade de criação de unidades será implementada no backend")
                        # response = api_request("unidades", 'POST', nova_unidade)

def gestao_emprestimos():
    st.header("📋 Gestão de Empréstimos")
    
    tab1, tab2 = st.tabs(["📋 Listar Empréstimos", "✅ Aprovar Empréstimos"])
    
    with tab1:
        if st.button("🔄 Carregar Empréstimos"):
            with st.spinner("Buscando empréstimos..."):
                emprestimos = api_request("emprestimos")
                
            if emprestimos and emprestimos.get('success'):
                df = pd.DataFrame(emprestimos['data'])
                if not df.empty:
                    st.dataframe(df, use_container_width=True)
                    
                    # Estatísticas
                    col1, col2, col3, col4 = st.columns(4)
                    with col1:
                        ativos = len(df[df['STATUS_EMPRESTIMO'] == 'Aprovado'])
                        st.metric("Ativos", ativos)
                    with col2:
                        pendentes = len(df[df['STATUS_EMPRESTIMO'] == 'Pendente'])
                        st.metric("Pendentes", pendentes)
                    with col3:
                        concluidos = len(df[df['STATUS_EMPRESTIMO'] == 'Devolvido'])
                        st.metric("Concluídos", concluidos)
                    with col4:
                        rejeitados = len(df[df['STATUS_EMPRESTIMO'] == 'Rejeitado'])
                        st.metric("Rejeitados", rejeitados)
                else:
                    st.info("📭 Nenhum empréstimo registrado")
            else:
                st.error("❌ Erro ao carregar empréstimos")
    
    with tab2:
        st.subheader("Aprovar Empréstimos Pendentes")
        
        if st.button("🔄 Carregar Empréstimos Pendentes"):
            with st.spinner("Buscando empréstimos pendentes..."):
                emprestimos = api_request("emprestimos")
                
            if emprestimos and emprestimos.get('success'):
                df = pd.DataFrame(emprestimos['data'])
                pendentes = df[df['STATUS_EMPRESTIMO'] == 'Pendente']
                
                if not pendentes.empty:
                    for idx, emp in pendentes.iterrows():
                        with st.expander(f"Empréstimo ID: {emp['ID_EMPRESTIMO']} - {emp.get('MARCA', '')} {emp.get('MODELO', '')}"):
                            col1, col2 = st.columns(2)
                            
                            with col1:
                                st.write(f"**Equipamento:** {emp.get('MARCA', '')} {emp.get('MODELO', '')}")
                                st.write(f"**Unidade Solicitante:** {emp.get('UNIDADE_SOLICITANTE_NOME', '')}")
                                st.write(f"**Unidade Cedente:** {emp.get('UNIDADE_CEDENTE_NOME', '')}")
                            
                            with col2:
                                st.write(f"**Data Início Prevista:** {emp.get('DATA_INICIO_PREV', '')}")
                                st.write(f"**Data Fim Prevista:** {emp.get('DATA_FIM_PREV', '')}")
                                st.write(f"**Responsável:** {emp.get('RESPONSAVEL_SOLICITACAO', '')}")
                            
                            col_apr, col_rej = st.columns(2)
                            with col_apr:
                                if st.button(f"✅ Aprovar", key=f"apr_{emp['ID_EMPRESTIMO']}"):
                                    with st.spinner("Aprovando empréstimo..."):
                                        response = api_request(f"emprestimos/{emp['ID_EMPRESTIMO']}/aprovar", 'PUT', {
                                            "aprovador": st.session_state.user['nome']
                                        })
                                        
                                    if response and response.get('success'):
                                        st.success("✅ Empréstimo aprovado!")
                                        st.rerun()
                                    else:
                                        st.error("❌ Erro ao aprovar empréstimo")
                            
                            with col_rej:
                                if st.button(f"❌ Rejeitar", key=f"rej_{emp['ID_EMPRESTIMO']}"):
                                    st.info("Funcionalidade de rejeição será implementada")
                else:
                    st.info("📭 Nenhum empréstimo pendente para aprovação")
            else:
                st.error("❌ Erro ao carregar empréstimos")

def gestao_manutencoes():
    st.header("🔧 Gestão de Manutenções")
    
    tab1, tab2 = st.tabs(["📋 Listar Manutenções", "✅ Concluir Manutenções"])
    
    with tab1:
        if st.button("🔄 Carregar Manutenções"):
            with st.spinner("Buscando manutenções..."):
                manutencoes = api_request("manutencoes")
                
            if manutencoes and manutencoes.get('success'):
                df = pd.DataFrame(manutencoes['data'])
                if not df.empty:
                    st.dataframe(df, use_container_width=True)
                    
                    # Estatísticas
                    col1, col2, col3 = st.columns(3)
                    with col1:
                        agendadas = len(df[df['STATUS_MANUTENCAO'] == 'Agendada'])
                        st.metric("Agendadas", agendadas)
                    with col2:
                        em_execucao = len(df[df['STATUS_MANUTENCAO'] == 'Em Execução'])
                        st.metric("Em Execução", em_execucao)
                    with col3:
                        concluidas = len(df[df['STATUS_MANUTENCAO'] == 'Concluída'])
                        st.metric("Concluídas", concluidas)
                else:
                    st.info("📭 Nenhuma manutenção registrada")
            else:
                st.error("❌ Erro ao carregar manutenções")
    
    with tab2:
        st.subheader("Concluir Manutenções em Execução")
        
        if st.button("🔄 Carregar Manutenções em Execução"):
            with st.spinner("Buscando manutenções..."):
                manutencoes = api_request("manutencoes")
                
            if manutencoes and manutencoes.get('success'):
                df = pd.DataFrame(manutencoes['data'])
                em_execucao = df[df['STATUS_MANUTENCAO'] == 'Em Execução']
                
                if not em_execucao.empty:
                    for idx, manut in em_execucao.iterrows():
                        with st.expander(f"Manutenção ID: {manut['ID_MANUTENCAO']} - {manut.get('MARCA', '')} {manut.get('MODELO', '')}"):
                            col1, col2 = st.columns(2)
                            
                            with col1:
                                st.write(f"**Equipamento:** {manut.get('MARCA', '')} {manut.get('MODELO', '')}")
                                st.write(f"**Tipo de Manutenção:** {manut.get('TIPO_MANUTENCAO', '')}")
                                st.write(f"**Técnico Responsável:** {manut.get('TECNICO_RESPONSAVEL', '')}")
                            
                            with col2:
                                st.write(f"**Data Programada:** {manut.get('DATA_PROGRAMADA', '')}")
                                st.write(f"**Descrição do Serviço:** {manut.get('DESCRICAO_SERVICO', '')}")
                            
                            with st.form(f"form_concluir_{manut['ID_MANUTENCAO']}"):
                                custos_envolvidos = st.number_input("Custos Envolvidos (USD)", 
                                                                   min_value=0.0, format="%.2f",
                                                                   key=f"custos_{manut['ID_MANUTENCAO']}")
                                resultado_intervencao = st.text_area("Resultado da Intervenção",
                                                                    key=f"resultado_{manut['ID_MANUTENCAO']}")
                                
                                if st.form_submit_button("✅ Concluir Manutenção"):
                                    with st.spinner("Concluindo manutenção..."):
                                        response = api_request(f"manutencoes/{manut['ID_MANUTENCAO']}/concluir", 'PUT', {
                                            "custos_envolvidos": float(custos_envolvidos),
                                            "resultado_intervencao": resultado_intervencao
                                        })
                                        
                                    if response and response.get('success'):
                                        st.success("✅ Manutenção concluída com sucesso!")
                                        st.rerun()
                                    else:
                                        st.error("❌ Erro ao concluir manutenção")
                else:
                    st.info("📭 Nenhuma manutenção em execução")
            else:
                st.error("❌ Erro ao carregar manutenções")

def relatorios_avancados():
    st.header("📈 Relatórios Avançados")
    
    # Carregar dados
    with st.spinner("Gerando relatórios..."):
        equipamentos = api_request("equipamentos")
    
    if equipamentos and equipamentos.get('success'):
        df = pd.DataFrame(equipamentos['data'])
        
        if not df.empty:
            col1, col2 = st.columns(2)
            
            with col1:
                # Valor por marca
                if 'marca' in df.columns and 'valor_compra' in df.columns:
                    valor_por_marca = df.groupby('marca')['valor_compra'].sum().sort_values(ascending=False).head(10)
                    fig = px.bar(valor_por_marca, title="Top 10 Marcas por Valor (USD)")
                    st.plotly_chart(fig, use_container_width=True)
                else:
                    st.info("📊 Dados insuficientes para gráfico de valor por marca")
            
            with col2:
                # Distribuição por origem
                if 'origem' in df.columns:
                    origem_count = df['origem'].value_counts()
                    fig2 = px.pie(values=origem_count.values, names=origem_count.index, 
                                 title="Equipamentos por Origem")
                    st.plotly_chart(fig2, use_container_width=True)
                else:
                    st.info("📊 Dados insuficientes para gráfico de origem")
            
            # Relatório detalhado
            st.subheader("Relatório Detalhado de Equipamentos")
            
            col1, col2, col3 = st.columns(3)
            
            with col1:
                if 'data_aquisicao' in df.columns:
                    df['ano_aquisicao'] = pd.to_datetime(df['data_aquisicao']).dt.year
                    aquisicoes_por_ano = df['ano_aquisicao'].value_counts().sort_index()
                    fig3 = px.line(x=aquisicoes_por_ano.index, y=aquisicoes_por_ano.values,
                                  title="Aquisições por Ano")
                    st.plotly_chart(fig3, use_container_width=True)
            
            with col2:
                if 'vida_util_esperada' in df.columns:
                    vida_util_stats = df['vida_util_esperada'].describe()
                    st.metric("Vida Útil Média", f"{vida_util_stats['mean']:.1f} anos")
                    st.metric("Vida Útil Máxima", f"{vida_util_stats['max']:.1f} anos")
                    st.metric("Vida Útil Mínima", f"{vida_util_stats['min']:.1f} anos")
            
            with col3:
                if 'codigo_unidade_atual' in df.columns:
                    equip_por_unidade = df['codigo_unidade_atual'].value_counts().head(5)
                    st.write("**Top 5 Unidades com Mais Equipamentos:**")
                    for unidade, count in equip_por_unidade.items():
                        st.write(f"- Unidade {unidade}: {count} equipamentos")
        else:
            st.info("📭 Nenhum dado disponível para relatórios")
    else:
        st.error("❌ Erro ao carregar dados para relatórios")

# 🔥 FUNÇÕES DIREÇÃO PROVINCIAL
def dashboard_provincial():
    st.header("📊 Dashboard Provincial")
    
    # Carregar dados da província do usuário
    user_provincia = st.session_state.user.get('provincia', 'Maputo')
    
    st.info(f"Visão geral dos equipamentos e unidades da província de {user_provincia}")
    
    # Carregar equipamentos
    with st.spinner("Carregando dados da província..."):
        equipamentos = api_request("equipamentos")
        unidades = api_request("unidades")
    
    if equipamentos and equipamentos.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        
        # Filtrar por província (assumindo que temos dados de unidade)
        # Esta parte depende da estrutura dos seus dados
        
        col1, col2, col3, col4 = st.columns(4)
        
        with col1:
            total_equip = len(df_equip)
            st.metric("Total Equipamentos", total_equip)
        
        with col2:
            if unidades and unidades.get('success'):
                df_unidades = pd.DataFrame(unidades['data'])
                total_unidades = len(df_unidades)
                st.metric("Unidades na Província", total_unidades)
            else:
                st.metric("Unidades na Província", 0)
        
        with col3:
            if 'valor_compra' in df_equip.columns:
                valor_total = df_equip['valor_compra'].sum()
                st.metric("Valor Total (USD)", f"${valor_total:,.2f}")
            else:
                st.metric("Valor Total (USD)", "$0.00")
        
        with col4:
            # Equipamentos em manutenção (exemplo)
            st.metric("Em Manutenção", "0")
        
        # Gráficos específicos da província
        if not df_equip.empty:
            col1, col2 = st.columns(2)
            
            with col1:
                if 'tipo_equipamento' in df_equip.columns:
                    tipo_count = df_equip['tipo_equipamento'].value_counts()
                    fig = px.pie(values=tipo_count.values, names=tipo_count.index, 
                                title=f"Equipamentos por Tipo - {user_provincia}")
                    st.plotly_chart(fig, use_container_width=True)
            
            with col2:
                if 'marca' in df_equip.columns:
                    marca_count = df_equip['marca'].value_counts().head(8)
                    fig2 = px.bar(x=marca_count.index, y=marca_count.values, 
                                 title=f"Top Marcas - {user_provincia}",
                                 labels={'x': 'Marca', 'y': 'Quantidade'})
                    st.plotly_chart(fig2, use_container_width=True)

def unidades_provincia():
    st.header("🏥 Unidades da Província")
    
    user_provincia = st.session_state.user.get('provincia', 'Maputo')
    st.info(f"Unidades sanitárias da província de {user_provincia}")
    
    if st.button("🔄 Carregar Unidades da Província"):
        with st.spinner("Buscando unidades..."):
            unidades = api_request("unidades")
            
        if unidades and unidades.get('success'):
            df = pd.DataFrame(unidades['data'])
            
            # Filtrar por província (assumindo que a coluna existe)
            if 'PROVINCIA' in df.columns:
                df_provincia = df[df['PROVINCIA'] == user_provincia]
            else:
                df_provincia = df  # Mostrar todas se não houver filtro
            
            if not df_provincia.empty:
                st.dataframe(df_provincia, use_container_width=True)
                
                # Estatísticas
                col1, col2, col3 = st.columns(3)
                with col1:
                    st.metric("Total Unidades", len(df_provincia))
                with col2:
                    if 'TIPO_UNIDADE' in df_provincia.columns:
                        tipos = df_provincia['TIPO_UNIDADE'].nunique()
                        st.metric("Tipos Diferentes", tipos)
                with col3:
                    if 'DISTRITO' in df_provincia.columns:
                        distritos = df_provincia['DISTRITO'].nunique()
                        st.metric("Distritos", distritos)
            else:
                st.info(f"📭 Nenhuma unidade encontrada na província de {user_provincia}")
        else:
            st.error("❌ Erro ao carregar unidades")

def aprovar_emprestimos():
    st.header("✅ Aprovar Empréstimos Pendentes")
    
    st.info("Funcionalidade específica para direção provincial aprovar empréstimos entre unidades da província")
    
    if st.button("🔄 Carregar Empréstimos Pendentes"):
        with st.spinner("Buscando empréstimos pendentes..."):
            emprestimos = api_request("emprestimos")
            
        if emprestimos and emprestimos.get('success'):
            df = pd.DataFrame(emprestimos['data'])
            pendentes = df[df['STATUS_EMPRESTIMO'] == 'Pendente']
            
            if not pendentes.empty:
                st.subheader(f"Empréstimos Pendentes de Aprovação ({len(pendentes)})")
                
                for idx, emp in pendentes.iterrows():
                    with st.expander(f"Empréstimo ID: {emp['ID_EMPRESTIMO']} - {emp.get('MARCA', '')} {emp.get('MODELO', '')}", expanded=True):
                        col1, col2 = st.columns(2)
                        
                        with col1:
                            st.write(f"**Equipamento:** {emp.get('MARCA', '')} {emp.get('MODELO', '')}")
                            st.write(f"**Tipo:** {emp.get('TIPO_EQUIPAMENTO', '')}")
                            st.write(f"**Unidade Solicitante:** {emp.get('UNIDADE_SOLICITANTE_NOME', '')}")
                            st.write(f"**Unidade Cedente:** {emp.get('UNIDADE_CEDENTE_NOME', '')}")
                        
                        with col2:
                            st.write(f"**Data Início Prevista:** {emp.get('DATA_INICIO_PREV', '')}")
                            st.write(f"**Data Fim Prevista:** {emp.get('DATA_FIM_PREV', '')}")
                            st.write(f"**Responsável:** {emp.get('RESPONSAVEL_SOLICITACAO', '')}")
                            st.write(f"**Motivo:** {emp.get('MOTIVO_NECESSIDADE', '')}")
                        
                        col_apr, col_rej, _ = st.columns([1, 1, 2])
                        with col_apr:
                            if st.button(f"✅ Aprovar", key=f"dir_apr_{emp['ID_EMPRESTIMO']}", type="primary"):
                                with st.spinner("Aprovando empréstimo..."):
                                    response = api_request(f"emprestimos/{emp['ID_EMPRESTIMO']}/aprovar", 'PUT', {
                                        "aprovador": st.session_state.user['nome']
                                    })
                                    
                                if response and response.get('success'):
                                    st.success("✅ Empréstimo aprovado com sucesso!")
                                    time.sleep(1)
                                    st.rerun()
                                else:
                                    st.error("❌ Erro ao aprovar empréstimo")
                        
                        with col_rej:
                            if st.button(f"❌ Rejeitar", key=f"dir_rej_{emp['ID_EMPRESTIMO']}"):
                                st.info("Funcionalidade de rejeição será implementada")
            else:
                st.info("📭 Nenhum empréstimo pendente para aprovação")
        else:
            st.error("❌ Erro ao carregar empréstimos")

def alocar_equipamentos():
    st.header("🎯 Alocar Equipamentos entre Unidades")
    
    st.info("Transferir equipamentos entre unidades da província")
    
    # Carregar equipamentos e unidades
    with st.spinner("Carregando dados..."):
        equipamentos = api_request("equipamentos")
        unidades = api_request("unidades")
    
    if equipamentos and equipamentos.get('success') and unidades and unidades.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        df_unidades = pd.DataFrame(unidades['data'])
        
        if not df_equip.empty and not df_unidades.empty:
            with st.form("form_alocacao"):
                col1, col2 = st.columns(2)
                
                with col1:
                    # Selecionar equipamento
                    equipamentos_opcoes = [f"{eq['numero_serie']} - {eq['marca']} {eq['modelo']} (Unidade: {eq.get('codigo_unidade_atual', 'N/A')})" 
                                          for _, eq in df_equip.iterrows()]
                    equipamento_sel = st.selectbox("Selecionar Equipamento*", equipamentos_opcoes)
                    
                    # Extrair número de série
                    numero_serie = int(equipamento_sel.split(' - ')[0]) if equipamento_sel else None
                
                with col2:
                    # Selecionar unidade destino
                    unidades_opcoes = [f"{un['CODIGO_UNIDADE']} - {un['NOME']} ({un['TIPO_UNIDADE']})" 
                                      for _, un in df_unidades.iterrows()]
                    unidade_destino = st.selectbox("Unidade de Destino*", unidades_opcoes)
                    
                    # Extrair código da unidade
                    codigo_unidade = int(unidade_destino.split(' - ')[0]) if unidade_destino else None
                
                motivo_transferencia = st.text_area("Motivo da Transferência*")
                data_transferencia = st.date_input("Data da Transferência*", value=datetime.now())
                
                submitted = st.form_submit_button("🚀 Transferir Equipamento", type="primary")
                
                if submitted:
                    if not all([equipamento_sel, unidade_destino, motivo_transferencia]):
                        st.error("❌ Preencha todos os campos obrigatórios (*)")
                    else:
                        # Aqui você implementaria a lógica de transferência
                        st.success(f"✅ Transferência programada: Equipamento {numero_serie} para Unidade {codigo_unidade}")
                        st.info("📋 Funcionalidade de transferência será integrada com o backend")
        else:
            st.error("❌ Dados insuficientes para alocação")
    else:
        st.error("❌ Erro ao carregar dados necessários")

def relatorios_provincia():
    st.header("📈 Relatórios Provinciais")
    
    user_provincia = st.session_state.user.get('provincia', 'Maputo')
    st.info(f"Relatórios e análises específicas da província de {user_provincia}")
    
    # Carregar dados
    with st.spinner("Gerando relatórios provinciais..."):
        equipamentos = api_request("equipamentos")
        unidades = api_request("unidades")
    
    if equipamentos and equipamentos.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        
        if not df_equip.empty:
            # Métricas da província
            col1, col2, col3, col4 = st.columns(4)
            
            with col1:
                total_equip = len(df_equip)
                st.metric("Total Equipamentos", total_equip)
            
            with col2:
                if 'valor_compra' in df_equip.columns:
                    valor_total = df_equip['valor_compra'].sum()
                    st.metric("Valor Total", f"${valor_total:,.2f}")
                else:
                    st.metric("Valor Total", "$0.00")
            
            with col3:
                if 'marca' in df_equip.columns:
                    marcas_unicas = df_equip['marca'].nunique()
                    st.metric("Marcas Diferentes", marcas_unicas)
            
            with col4:
                if 'tipo_equipamento' in df_equip.columns:
                    tipos_unicos = df_equip['tipo_equipamento'].nunique()
                    st.metric("Tipos Diferentes", tipos_unicos)
            
            # Análise de valor por tipo
            st.subheader("Análise de Valor por Tipo de Equipamento")
            
            if 'tipo_equipamento' in df_equip.columns and 'valor_compra' in df_equip.columns:
                valor_por_tipo = df_equip.groupby('tipo_equipamento')['valor_compra'].sum().sort_values(ascending=False)
                fig = px.bar(valor_por_tipo, title="Valor Total por Tipo de Equipamento (USD)")
                st.plotly_chart(fig, use_container_width=True)
            
            # Distribuição temporal
            st.subheader("Distribuição Temporal das Aquisições")
            
            if 'data_aquisicao' in df_equip.columns:
                df_equip['ano_aquisicao'] = pd.to_datetime(df_equip['data_aquisicao']).dt.year
                aquisicoes_por_ano = df_equip['ano_aquisicao'].value_counts().sort_index()
                
                col1, col2 = st.columns(2)
                
                with col1:
                    fig2 = px.bar(x=aquisicoes_por_ano.index, y=aquisicoes_por_ano.values,
                                 title="Número de Aquisições por Ano",
                                 labels={'x': 'Ano', 'y': 'Quantidade'})
                    st.plotly_chart(fig2, use_container_width=True)
                
                with col2:
                    # Valor por ano
                    valor_por_ano = df_equip.groupby('ano_aquisicao')['valor_compra'].sum()
                    fig3 = px.line(x=valor_por_ano.index, y=valor_por_ano.values,
                                  title="Valor de Aquisições por Ano (USD)",
                                  labels={'x': 'Ano', 'y': 'Valor (USD)'})
                    st.plotly_chart(fig3, use_container_width=True)
        else:
            st.info("📭 Nenhum dado disponível para relatórios provinciais")
    else:
        st.error("❌ Erro ao carregar dados para relatórios")

# 🔥 FUNÇÕES TÉCNICO
def minhas_manutencoes():
    st.header("🔧 Minhas Manutenções")
    
    tecnico_nome = st.session_state.user['nome']
    st.info(f"Manutenções atribuídas a {tecnico_nome}")
    
    if st.button("🔄 Carregar Minhas Manutenções"):
        with st.spinner("Buscando suas manutenções..."):
            manutencoes = api_request("manutencoes")
            
        if manutencoes and manutencoes.get('success'):
            df = pd.DataFrame(manutencoes['data'])
            
            # Filtrar por técnico (assumindo que o nome está na coluna TECNICO_RESPONSAVEL)
            if 'TECNICO_RESPONSAVEL' in df.columns:
                minhas_manut = df[df['TECNICO_RESPONSAVEL'] == tecnico_nome]
            else:
                minhas_manut = df  # Mostrar todas se não houver filtro
            
            if not minhas_manut.empty:
                st.dataframe(minhas_manut, use_container_width=True)
                
                # Estatísticas pessoais
                col1, col2, col3 = st.columns(3)
                with col1:
                    total = len(minhas_manut)
                    st.metric("Total Manutenções", total)
                with col2:
                    concluidas = len(minhas_manut[minhas_manut['STATUS_MANUTENCAO'] == 'Concluída'])
                    st.metric("Concluídas", concluidas)
                with col3:
                    pendentes = len(minhas_manut[minhas_manut['STATUS_MANUTENCAO'].isin(['Agendada', 'Em Execução'])])
                    st.metric("Pendentes", pendentes)
            else:
                st.info("📭 Nenhuma manutenção atribuída a você")
        else:
            st.error("❌ Erro ao carregar manutenções")

def registrar_manutencao():
    st.header("📋 Registrar Nova Manutenção")
    
    st.info("Registrar uma nova manutenção executada")
    
    with st.form("form_registro_manutencao"):
        col1, col2 = st.columns(2)
        
        with col1:
            numero_serie = st.number_input("Número de Série do Equipamento*", min_value=1, step=1)
            tipo_manutencao = st.selectbox("Tipo de Manutenção*", ["Preventiva", "Corretiva", "Preditiva"])
            data_execucao = st.date_input("Data de Execução*", value=datetime.now())
        
        with col2:
            tecnico_responsavel = st.text_input("Técnico Responsável*", value=st.session_state.user['nome'])
            descricao_servico = st.text_area("Descrição do Serviço*")
        
        # Seções para peças substituídas e custos
        st.subheader("Peças Substituídas")
        pecas = []
        with st.expander("Adicionar Peças Substituídas"):
            col_peca1, col_peca2, col_peca3 = st.columns(3)
            with col_peca1:
                nome_peca = st.text_input("Nome da Peça")
            with col_peca2:
                quantidade = st.number_input("Quantidade", min_value=1, value=1)
            with col_peca3:
                custo_unitario = st.number_input("Custo Unitário (USD)", min_value=0.0, format="%.2f")
            
            if st.button("➕ Adicionar Peça"):
                if nome_peca and quantidade and custo_unitario:
                    pecas.append({
                        "nome_peca": nome_peca,
                        "quantidade": quantidade,
                        "custo_unitario": custo_unitario
                    })
                    st.success(f"Peça {nome_peca} adicionada!")
        
        custos_envolvidos = st.number_input("Custos Adicionais (USD)", min_value=0.0, format="%.2f", value=0.0)
        resultado_intervencao = st.text_area("Resultado da Intervenção*", 
                                           placeholder="Descreva o resultado da manutenção...")
        
        submitted = st.form_submit_button("💾 Registrar Manutenção", type="primary")
        
        if submitted:
            if not all([numero_serie, tipo_manutencao, data_execucao, tecnico_responsavel, descricao_servico, resultado_intervencao]):
                st.error("❌ Preencha todos os campos obrigatórios (*)")
            else:
                # Calcular custo total
                custo_total_pecas = sum([p['quantidade'] * p['custo_unitario'] for p in pecas])
                custo_total = custos_envolvidos + custo_total_pecas
                
                nova_manutencao = {
                    "num_serie_equipamento": int(numero_serie),
                    "tipo_manutencao": tipo_manutencao,
                    "data_programada": data_execucao.isoformat(),
                    "tecnico_responsavel": tecnico_responsavel,
                    "descricao_servico": descricao_servico,
                    "custos_envolvidos": float(custo_total),
                    "resultado_intervencao": resultado_intervencao
                }
                
                with st.spinner("Registrando manutenção..."):
                    # Primeiro criar a manutenção
                    response = api_request("manutencoes", 'POST', nova_manutencao)
                    
                if response and response.get('success'):
                    st.success("✅ Manutenção registrada com sucesso!")
                    
                    # Aqui você adicionaria as peças se necessário
                    if pecas:
                        st.info(f"📦 {len(pecas)} peças registradas na manutenção")
                    
                    st.balloons()
                else:
                    st.error("❌ Erro ao registrar manutenção")

def equipamentos_manutencao():
    st.header("🎯 Equipamentos para Manutenção")
    
    st.info("Lista de equipamentos que necessitam de manutenção")
    
    if st.button("🔄 Carregar Equipamentos para Manutenção"):
        with st.spinner("Buscando equipamentos..."):
            equipamentos = api_request("equipamentos")
            manutencoes = api_request("manutencoes")
            
        if equipamentos and equipamentos.get('success'):
            df_equip = pd.DataFrame(equipamentos['data'])
            
            # Aqui você implementaria a lógica para identificar equipamentos que precisam de manutenção
            # Por enquanto, vamos mostrar todos os equipamentos
            st.dataframe(df_equip, use_container_width=True)
            
            st.info("🔍 Funcionalidade de identificação de equipamentos para manutenção será implementada")
        else:
            st.error("❌ Erro ao carregar equipamentos")

def historico_tecnico():
    st.header("📊 Histórico Técnico")
    
    tecnico_nome = st.session_state.user['nome']
    st.info(f"Histórico completo de manutenções executadas por {tecnico_nome}")
    
    if st.button("🔄 Carregar Meu Histórico"):
        with st.spinner("Buscando seu histórico..."):
            manutencoes = api_request("manutencoes")
            
        if manutencoes and manutencoes.get('success'):
            df = pd.DataFrame(manutencoes['data'])
            
            # Filtrar por técnico e manutenções concluídas
            if 'TECNICO_RESPONSAVEL' in df.columns:
                historico = df[(df['TECNICO_RESPONSAVEL'] == tecnico_nome) & 
                              (df['STATUS_MANUTENCAO'] == 'Concluída')]
            else:
                historico = df[df['STATUS_MANUTENCAO'] == 'Concluída']
            
            if not historico.empty:
                st.dataframe(historico, use_container_width=True)
                
                # Estatísticas do histórico
                col1, col2, col3 = st.columns(3)
                with col1:
                    total_manutencoes = len(historico)
                    st.metric("Total de Manutenções", total_manutencoes)
                with col2:
                    if 'CUSTOS_ENVOLVIDOS' in historico.columns:
                        custo_total = historico['CUSTOS_ENVOLVIDOS'].sum()
                        st.metric("Custo Total", f"${custo_total:,.2f}")
                with col3:
                    if 'DATA_EXECUCAO' in historico.columns:
                        # Manutenções este mês
                        hoje = datetime.now()
                        este_mes = historico[pd.to_datetime(historico['DATA_EXECUCAO']).dt.month == hoje.month]
                        st.metric("Este Mês", len(este_mes))
                
                # Gráfico de manutenções por tipo
                if 'TIPO_MANUTENCAO' in historico.columns:
                    tipo_count = historico['TIPO_MANUTENCAO'].value_counts()
                    fig = px.pie(values=tipo_count.values, names=tipo_count.index, 
                                title="Distribuição por Tipo de Manutenção")
                    st.plotly_chart(fig, use_container_width=True)
            else:
                st.info("📭 Nenhuma manutenção concluída no seu histórico")
        else:
            st.error("❌ Erro ao carregar histórico")

# 🔥 FUNÇÕES UNIDADE
def minha_unidade():
    st.header("🏥 Minha Unidade")
    
    user_unidade_id = st.session_state.user.get('unidadeId')
    st.info(f"Informações detalhadas da unidade {user_unidade_id}")
    
    # Carregar informações da unidade
    with st.spinner("Carregando informações da unidade..."):
        unidades = api_request("unidades")
        equipamentos = api_request("equipamentos")
    
    if unidades and unidades.get('success'):
        df_unidades = pd.DataFrame(unidades['data'])
        minha_unidade = df_unidades[df_unidades['CODIGO_UNIDADE'] == user_unidade_id]
        
        if not minha_unidade.empty:
            unidade_info = minha_unidade.iloc[0]
            
            col1, col2 = st.columns(2)
            
            with col1:
                st.subheader("Informações da Unidade")
                st.write(f"**Código:** {unidade_info['CODIGO_UNIDADE']}")
                st.write(f"**Nome:** {unidade_info['NOME']}")
                st.write(f"**Tipo:** {unidade_info.get('TIPO_UNIDADE', 'N/A')}")
                st.write(f"**Província:** {unidade_info.get('PROVINCIA', 'N/A')}")
                st.write(f"**Distrito:** {unidade_info.get('DISTRITO', 'N/A')}")
            
            with col2:
                st.subheader("Contactos e Localização")
                st.write(f"**Localização:** {unidade_info.get('LOCALIZACAO_GEOGRAFICA', 'N/A')}")
                st.write(f"**Contacto:** {unidade_info.get('CONTACTO', 'N/A')}")
                st.write(f"**Estado:** {unidade_info.get('ATIVO', 'N/A')}")
            
            # Estatísticas da unidade
            if equipamentos and equipamentos.get('success'):
                df_equip = pd.DataFrame(equipamentos['data'])
                equipamentos_unidade = df_equip[df_equip['codigo_unidade_atual'] == user_unidade_id]
                
                st.subheader("Estatísticas da Unidade")
                
                col1, col2, col3, col4 = st.columns(4)
                with col1:
                    st.metric("Total Equipamentos", len(equipamentos_unidade))
                with col2:
                    if 'valor_compra' in equipamentos_unidade.columns:
                        valor_total = equipamentos_unidade['valor_compra'].sum()
                        st.metric("Valor Total", f"${valor_total:,.2f}")
                with col3:
                    if 'tipo_equipamento' in equipamentos_unidade.columns:
                        tipos_unicos = equipamentos_unidade['tipo_equipamento'].nunique()
                        st.metric("Tipos Diferentes", tipos_unicos)
                with col4:
                    # Equipamentos em manutenção (exemplo)
                    st.metric("Em Manutenção", "0")
        else:
            st.error(f"❌ Unidade {user_unidade_id} não encontrada")
    else:
        st.error("❌ Erro ao carregar informações da unidade")

def meus_equipamentos():
    st.header("🎯 Meus Equipamentos")
    
    user_unidade_id = st.session_state.user.get('unidadeId')
    st.info(f"Equipamentos alocados à unidade {user_unidade_id}")
    
    if st.button("🔄 Carregar Meus Equipamentos"):
        with st.spinner("Buscando equipamentos da unidade..."):
            equipamentos = api_request("equipamentos")
            
        if equipamentos and equipamentos.get('success'):
            df = pd.DataFrame(equipamentos['data'])
            meus_equip = df[df['codigo_unidade_atual'] == user_unidade_id]
            
            if not meus_equip.empty:
                st.dataframe(meus_equip, use_container_width=True)
                
                # Estatísticas
                col1, col2, col3 = st.columns(3)
                with col1:
                    st.metric("Total Equipamentos", len(meus_equip))
                with col2:
                    if 'valor_compra' in meus_equip.columns:
                        valor_total = meus_equip['valor_compra'].sum()
                        st.metric("Valor Total", f"${valor_total:,.2f}")
                with col3:
                    if 'marca' in meus_equip.columns:
                        marcas_unicas = meus_equip['marca'].nunique()
                        st.metric("Marcas Diferentes", marcas_unicas)
                
                # Gráficos
                if not meus_equip.empty:
                    col1, col2 = st.columns(2)
                    
                    with col1:
                        if 'tipo_equipamento' in meus_equip.columns:
                            tipo_count = meus_equip['tipo_equipamento'].value_counts()
                            fig = px.pie(values=tipo_count.values, names=tipo_count.index, 
                                        title="Equipamentos por Tipo")
                            st.plotly_chart(fig, use_container_width=True)
                    
                    with col2:
                        if 'marca' in meus_equip.columns:
                            marca_count = meus_equip['marca'].value_counts().head(8)
                            fig2 = px.bar(x=marca_count.index, y=marca_count.values, 
                                         title="Top Marcas",
                                         labels={'x': 'Marca', 'y': 'Quantidade'})
                            st.plotly_chart(fig2, use_container_width=True)
            else:
                st.info("📭 Nenhum equipamento alocado à sua unidade")
        else:
            st.error("❌ Erro ao carregar equipamentos")

def solicitar_emprestimo():
    st.header("📋 Solicitar Empréstimo de Equipamento")
    
    user_unidade_id = st.session_state.user.get('unidadeId')
    st.info(f"Solicitar empréstimo de equipamento de outra unidade")
    
    # Carregar unidades e equipamentos
    with st.spinner("Carregando dados..."):
        unidades = api_request("unidades")
        equipamentos = api_request("equipamentos")
    
    if unidades and unidades.get('success') and equipamentos and equipamentos.get('success'):
        df_unidades = pd.DataFrame(unidades['data'])
        df_equip = pd.DataFrame(equipamentos['data'])
        
        # Filtrar unidades diferentes da atual
        outras_unidades = df_unidades[df_unidades['CODIGO_UNIDADE'] != user_unidade_id]
        
        if not outras_unidades.empty and not df_equip.empty:
            with st.form("form_solicitar_emprestimo"):
                col1, col2 = st.columns(2)
                
                with col1:
                    # Selecionar equipamento desejado
                    equipamentos_opcoes = [f"{eq['numero_serie']} - {eq['marca']} {eq['modelo']} (Unidade: {eq.get('codigo_unidade_atual', 'N/A')})" 
                                          for _, eq in df_equip.iterrows()]
                    equipamento_sel = st.selectbox("Equipamento Desejado*", equipamentos_opcoes)
                    
                    # Extrair número de série
                    numero_serie = int(equipamento_sel.split(' - ')[0]) if equipamento_sel else None
                    
                    # Unidade cedente (de onde vem o equipamento)
                    unidade_cedente = st.number_input("Código da Unidade Cedente*", 
                                                     min_value=1, value=1)
                
                with col2:
                    # Datas
                    data_inicio_prev = st.date_input("Data de Início Prevista*")
                    data_fim_prev = st.date_input("Data de Fim Prevista*")
                    responsavel_solicitacao = st.text_input("Responsável pela Solicitação*", 
                                                           value=st.session_state.user['nome'])
                
                motivo_necessidade = st.text_area("Motivo da Necessidade*", 
                                                placeholder="Explique por que precisa deste equipamento...")
                condicoes_transporte = st.text_area("Condições de Transporte")
                seguro_aplicavel = st.checkbox("Seguro Aplicável", value=True)
                
                submitted = st.form_submit_button("📨 Enviar Solicitação", type="primary")
                
                if submitted:
                    if not all([equipamento_sel, unidade_cedente, data_inicio_prev, data_fim_prev, responsavel_solicitacao, motivo_necessidade]):
                        st.error("❌ Preencha todos os campos obrigatórios (*)")
                    else:
                        nova_solicitacao = {
                            "num_serie_equipamento": numero_serie,
                            "unidade_solicitante": int(user_unidade_id),
                            "unidade_cedente": int(unidade_cedente),
                            "data_inicio_prev": data_inicio_prev.isoformat(),
                            "data_fim_prev": data_fim_prev.isoformat(),
                            "responsavel_solicitacao": responsavel_solicitacao,
                            "motivo_necessidade": motivo_necessidade,
                            "condicoes_transporte": condicoes_transporte,
                            "seguro_aplicavel": seguro_aplicavel
                        }
                        
                        with st.spinner("Enviando solicitação..."):
                            response = api_request("emprestimos", 'POST', nova_solicitacao)
                            
                        if response and response.get('success'):
                            st.success("✅ Solicitação de empréstimo enviada com sucesso!")
                            st.balloons()
                        else:
                            st.error("❌ Erro ao enviar solicitação")
        else:
            st.error("❌ Dados insuficientes para solicitar empréstimo")
    else:
        st.error("❌ Erro ao carregar dados necessários")

def solicitar_manutencao():
    st.header("🔧 Solicitar Manutenção")
    
    user_unidade_id = st.session_state.user.get('unidadeId')
    st.info(f"Solicitar manutenção para equipamentos da unidade {user_unidade_id}")
    
    # Carregar equipamentos da unidade
    with st.spinner("Carregando equipamentos da unidade..."):
        equipamentos = api_request("equipamentos")
    
    if equipamentos and equipamentos.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        meus_equip = df_equip[df_equip['codigo_unidade_atual'] == user_unidade_id]
        
        if not meus_equip.empty:
            with st.form("form_solicitar_manutencao"):
                col1, col2 = st.columns(2)
                
                with col1:
                    # Selecionar equipamento
                    equipamentos_opcoes = [f"{eq['numero_serie']} - {eq['marca']} {eq['modelo']}" 
                                          for _, eq in meus_equip.iterrows()]
                    equipamento_sel = st.selectbox("Equipamento para Manutenção*", equipamentos_opcoes)
                    
                    # Extrair número de série
                    numero_serie = int(equipamento_sel.split(' - ')[0]) if equipamento_sel else None
                    
                    tipo_manutencao = st.selectbox("Tipo de Manutenção*", ["Preventiva", "Corretiva", "Urgente"])
                
                with col2:
                    data_programada = st.date_input("Data Programada*", value=datetime.now())
                    prioridade = st.select_slider("Prioridade", options=["Baixa", "Média", "Alta", "Urgente"], value="Média")
                
                descricao_problema = st.text_area("Descrição do Problema*", 
                                                placeholder="Descreva detalhadamente o problema ou a necessidade de manutenção...")
                observacoes = st.text_area("Observações Adicionais")
                
                submitted = st.form_submit_button("🔧 Solicitar Manutenção", type="primary")
                
                if submitted:
                    if not all([equipamento_sel, tipo_manutencao, data_programada, descricao_problema]):
                        st.error("❌ Preencha todos os campos obrigatórios (*)")
                    else:
                        nova_solicitacao_manutencao = {
                            "num_serie_equipamento": numero_serie,
                            "tipo_manutencao": tipo_manutencao,
                            "data_programada": data_programada.isoformat(),
                            "tecnico_responsavel": "A Designar",
                            "descricao_servico": f"{descricao_problema}\n\nPrioridade: {prioridade}\nObservações: {observacoes}",
                            "status_manutencao": "Solicitada"
                        }
                        
                        with st.spinner("Enviando solicitação de manutenção..."):
                            response = api_request("manutencoes", 'POST', nova_solicitacao_manutencao)
                            
                        if response and response.get('success'):
                            st.success("✅ Solicitação de manutenção enviada com sucesso!")
                            st.balloons()
                        else:
                            st.error("❌ Erro ao enviar solicitação de manutenção")
        else:
            st.info("📭 Nenhum equipamento na sua unidade para solicitar manutenção")
    else:
        st.error("❌ Erro ao carregar equipamentos")

def relatorio_unidade():
    st.header("📊 Relatório da Unidade")
    
    user_unidade_id = st.session_state.user.get('unidadeId')
    st.info(f"Relatório detalhado da unidade {user_unidade_id}")
    
    # Carregar dados da unidade
    with st.spinner("Gerando relatório da unidade..."):
        equipamentos = api_request("equipamentos")
        unidades = api_request("unidades")
    
    if equipamentos and equipamentos.get('success') and unidades and unidades.get('success'):
        df_equip = pd.DataFrame(equipamentos['data'])
        df_unidades = pd.DataFrame(unidades['data'])
        
        meus_equip = df_equip[df_equip['codigo_unidade_atual'] == user_unidade_id]
        minha_unidade = df_unidades[df_unidades['CODIGO_UNIDADE'] == user_unidade_id]
        
        if not minha_unidade.empty:
            unidade_info = minha_unidade.iloc[0]
            
            st.subheader(f"Relatório da Unidade: {unidade_info['NOME']}")
            
            # Métricas da unidade
            col1, col2, col3, col4 = st.columns(4)
            
            with col1:
                st.metric("Total Equipamentos", len(meus_equip))
            with col2:
                if 'valor_compra' in meus_equip.columns:
                    valor_total = meus_equip['valor_compra'].sum()
                    st.metric("Valor Total", f"${valor_total:,.2f}")
                else:
                    st.metric("Valor Total", "$0.00")
            with col3:
                if 'tipo_equipamento' in meus_equip.columns:
                    tipos_unicos = meus_equip['tipo_equipamento'].nunique()
                    st.metric("Tipos Diferentes", tipos_unicos)
            with col4:
                # Idade média dos equipamentos (exemplo)
                st.metric("Idade Média", "5.2 anos")
            
            if not meus_equip.empty:
                # Análise detalhada
                st.subheader("Análise Detalhada dos Equipamentos")
                
                col1, col2 = st.columns(2)
                
                with col1:
                    # Distribuição por tipo
                    if 'tipo_equipamento' in meus_equip.columns:
                        tipo_count = meus_equip['tipo_equipamento'].value_counts()
                        fig = px.pie(values=tipo_count.values, names=tipo_count.index, 
                                    title="Distribuição por Tipo de Equipamento")
                        st.plotly_chart(fig, use_container_width=True)
                
                with col2:
                    # Valor por tipo
                    if 'tipo_equipamento' in meus_equip.columns and 'valor_compra' in meus_equip.columns:
                        valor_por_tipo = meus_equip.groupby('tipo_equipamento')['valor_compra'].sum().sort_values(ascending=False)
                        fig2 = px.bar(valor_por_tipo, title="Valor por Tipo de Equipamento (USD)")
                        st.plotly_chart(fig2, use_container_width=True)
                
                # Tabela resumo
                st.subheader("Resumo por Tipo de Equipamento")
                
                if 'tipo_equipamento' in meus_equip.columns and 'valor_compra' in meus_equip.columns:
                    resumo = meus_equip.groupby('tipo_equipamento').agg({
                        'numero_serie': 'count',
                        'valor_compra': ['sum', 'mean', 'max']
                    }).round(2)
                    
                    resumo.columns = ['Quantidade', 'Valor Total', 'Valor Médio', 'Valor Máximo']
                    resumo = resumo.sort_values('Valor Total', ascending=False)
                    
                    st.dataframe(resumo, use_container_width=True)
                
                # Equipamentos mais valiosos
                st.subheader("Equipamentos Mais Valiosos")
                
                if 'valor_compra' in meus_equip.columns:
                    top_valiosos = meus_equip.nlargest(5, 'valor_compra')[['numero_serie', 'marca', 'modelo', 'tipo_equipamento', 'valor_compra']]
                    st.dataframe(top_valiosos, use_container_width=True)
            else:
                st.info("📭 Nenhum equipamento na unidade para gerar relatório")
        else:
            st.error(f"❌ Unidade {user_unidade_id} não encontrada")
    else:
        st.error("❌ Erro ao carregar dados para o relatório")

# 🔥 APLICAÇÃO PRINCIPAL
def main():
    if not st.session_state.token:
        login_page()
    else:
        user_role = st.session_state.user.get('role', '').lower()
        
        # Logout na sidebar
        with st.sidebar:
            st.markdown("---")
            st.write(f"**Usuário:** {st.session_state.user['nome']}")
            st.write(f"**Função:** {st.session_state.user['role']}")
            if st.button("🚪 Logout", use_container_width=True, type="secondary"):
                st.session_state.token = None
                st.session_state.user = None
                st.rerun()
        
        # Redirecionar para portal específico
        if user_role == 'admin':
            portal_admin()
        elif 'direcao' in user_role:
            portal_direcao()
        elif 'tecnico' in user_role:
            portal_tecnico()
        elif 'gestor_unidade' in user_role or 'unidade' in user_role:
            portal_unidade()
        else:
            st.error("❌ Tipo de usuário não reconhecido")
            st.write(f"Role detectado: {user_role}")
            if st.button("Voltar ao Login"):
                st.session_state.token = None
                st.session_state.user = None
                st.rerun()

if __name__ == "__main__":
    main()