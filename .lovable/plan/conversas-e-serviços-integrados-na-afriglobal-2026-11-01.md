# Conversas e serviços integrados na AfriGlobal

## Objetivo
Reunir negociações, comprovativos e apoio dentro da plataforma, ligando cada conversa ao pedido correspondente e tornando todos os serviços fáceis de encontrar.

## 1. Central de conversas
- Criar **Mensagens** com lista de conversas, pesquisa, filtros por serviço, mensagens não lidas e acesso direto ao pedido.
- Separar conversas entre pessoas das conversas com a IA.
- Criar conversas a partir de pedidos de shoppers, compras no Mercado Nacional, envios e recolhas; incluir apenas as partes autorizadas e a equipa de apoio quando necessária.
- Adicionar ações “Conversar sobre este pedido” nos pedidos e painéis existentes, sem exigir que o utilizador procure contactos.
- Mostrar hora das mensagens, estado de leitura, envio em curso, falhas com possibilidade de tentar novamente e atualizações em tempo real.
- Permitir denunciar uma conversa e pedir intervenção da equipa. Não apagar mensagens que constituam evidência de uma transação; alterações e moderação devem ficar identificadas.

## 2. Comprovativos e documentos privados
- Partilhar imagens e PDF nas conversas, com descrição, data, remetente e associação ao pedido.
- Classificar anexos como comprovativo de pagamento, fatura, fotografia de produto ou outro documento.
- Mostrar histórico de comprovativos junto ao pedido, sem transformar um ficheiro enviado em confirmação automática de pagamento.
- Validar formatos e tamanho, proteger os ficheiros e permitir abertura apenas aos participantes autorizados.
- Impedir anexos públicos, documentos de identidade expostos e inclusão automática de documentos privados na IA.

## 3. IA da AfriGlobal
- Usar **conversas separadas**, guardadas **na conta**, conforme escolhido; cada conversa terá endereço próprio e poderá ser retomada noutro dispositivo.
- A IA poderá explicar serviços, custos estimados, regras, documentos necessários e o estado dos pedidos que o utilizador tem autorização para consultar.
- Integrar consultas de câmbio e rotas já disponíveis; distinguir dados de voo/navio de rastreio da encomenda e respeitar quotas dos serviços.
- Mostrar quais consultas foram feitas e respetivas fontes. Não dar à IA acesso a contas alheias, chaves, documentos de identificação ou localização GPS precisa.
- Nesta implementação, a IA presta apoio e consulta informação; não aprova pagamentos, atribui privilégios nem altera estados de pedidos por iniciativa própria.
- Mostrar resposta em progresso, opção de parar e erros claros. Testar o serviço; se houver bloqueio de créditos ou acesso, guardar o histórico e apresentar a limitação sem simular uma resposta.

## 4. Plataforma em harmonia
- Tornar **Mensagens**, **IA**, **Mercado Nacional**, **Compras**, **Envios**, **Câmbio e transportes**, **Notícias** e **Guia** acessíveis na navegação e na área da conta.
- Manter botões e percursos consistentes entre clientes, shoppers, vendedores e equipa.
- Direcionar negociações e comprovativos para as conversas internas. Manter WhatsApp apenas como contacto inicial/alerta, sem o apresentar como arquivo oficial da transação.
- Atualizar termos e avisos junto às conversas e pedidos: **“Trate negociações, acordos e comprovativos na AfriGlobal. Assuntos tratados fora da plataforma ficam fora do nosso processo de acompanhamento e mediação, sem prejuízo dos direitos previstos na lei.”**
- Preservar azul, branco e castanho, identidade AfriGlobal e utilização confortável no telemóvel.

## Segurança e detalhes técnicos
- Criar tabelas próprias para conversas, participantes, mensagens, anexos, leituras e denúncias, com permissões explícitas e políticas de acesso por participante.
- Gerar participantes a partir da propriedade real do pedido no servidor; nunca aceitar que o cliente escolha arbitrariamente quem pode aceder a um pedido.
- Guardar ficheiros numa área privada e usar acesso temporário verificado.
- Manter a IA numa função autenticada, com histórico por conversa e utilizador, chamadas em streaming e ferramentas de consulta limitadas.
- Guardar histórico de IA no formato de mensagens do SDK; verificar a propriedade da conversa antes de ler, consultar ferramentas ou guardar respostas.
- Usar notificações privadas e atualizar a conversa apenas quando o utilizador autorizado receber o evento.
- Não alterar pagamentos, verificações de identidade ou privilégios existentes.

## Verificação antes de concluir
- Testar duas contas: participantes veem a conversa e anexos; terceiros não conseguem lê-los nem juntar-se.
- Enviar mensagem e comprovativo reais de teste, abrir na outra conta, confirmar aviso e leitura, recarregar e confirmar persistência.
- Criar duas conversas de IA, enviar mensagens, alternar e recarregar para confirmar históricos separados; verificar que pedidos de terceiros não são expostos.
- Testar os acessos a partir de pedidos e painéis, estados vazios, falhas e apresentação em computador e telemóvel.
- Se créditos ou uma sessão de teste de outra conta impedirem alguma verificação, indicar precisamente o que ficou por confirmar.