# Política de privacidade do Tracewall

Última atualização: 27 de dezembro de 2026

O Tracewall não coleta, transmite, vende nem compartilha nenhum dado. Ele não tem servidores, nem análises, nem contas. Tudo o que ele guarda fica no seu navegador, no seu dispositivo.

Esta política vale para o Tracewall em todos os navegadores em que ele funciona, incluindo Chrome e Firefox (em computadores e no Android). Onde está escrito Chrome, o Firefox funciona da mesma forma.

## O que fica guardado no seu dispositivo

- **Histórico de bloqueios.** Para cada solicitação bloqueada: o horário, o site em que você estava e o domínio que foi bloqueado. Os endereços completos não são guardados. O histórico é mantido por 90 dias e você pode apagá-lo a qualquer momento com **Limpar histórico** na página de histórico. Isso apaga só o que o Tracewall guarda; nunca mexe no histórico do seu navegador.
- **Totais.** Quantas vezes cada domínio foi bloqueado e uma estimativa dos dados economizados. Também quantos vídeos do YouTube ficaram sem anúncios, quantos intervalos comerciais da Twitch foram cobertos e quantos sites de golpe foram barrados: só números, nunca quais vídeos, lives ou sites.
- **Resumos mensais.** Quando um mês termina, um resumo curto dele é guardado para a retrospectiva anual: quantas solicitações foram bloqueadas, a quais empresas de rastreamento e categorias elas pertenciam e em quais dias da semana e horários. Ele não contém sites, páginas nem endereços. **Limpar histórico** apaga esses resumos também.
- **Medalhas.** Os níveis de medalhas alcançados e quando. **Limpar histórico** os mantém, junto com as contagens de YouTube, Twitch e sites golpistas acima, a menos que você marque **Zerar também medalhas e contagens**.
- **Backups, só se você fizer um.** **Salvar backup** na página de histórico grava seu histórico, os resumos mensais, os totais e as conquistas em um arquivo no seu computador. O Tracewall não envia esse arquivo para lugar nenhum; para onde ele vai é você quem decide. Ele lista os sites do seu histórico, então guarde-o com cuidado. **Restaurar backup** lê um arquivo desses de volta; isso nunca altera suas configurações.
- **Suas configurações.** Sites e páginas que você liberou do bloqueio, elementos que você escolheu ocultar e quais proteções estão ativadas.

Abas anônimas nunca são gravadas no histórico. Você pode parar de registrar o histórico a qualquer momento com a chave **Manter histórico** na página de histórico. Remover a extensão apaga todos esses dados.

## O que sai do seu dispositivo

Nada, a menos que você ative **Pular patrocínios em vídeos do YouTube**. Fora isso, o Tracewall não faz nenhuma solicitação de rede própria. As regras de filtro e a lista de empresas de rastreamento vêm junto com a extensão e só são atualizadas pelas atualizações normais da extensão.

A página de boas-vindas que abre quando você instala o Tracewall faz parte da extensão e não carrega nada da internet. Quando você remove o Tracewall, seu navegador abre uma página de despedida no site do Tracewall (tracewall.azee.ca) que pergunta o que deu errado. O endereço dela contém apenas o seu idioma, nada sobre você ou sua navegação. O site não tem análises nem cookies; como qualquer site, a hospedagem dele (GitHub Pages) vê seu endereço IP.

**Pular patrocínios em vídeos do YouTube** vem desativado. Quando você ativa, o Tracewall consulta o banco de dados comunitário do [SponsorBlock](https://sponsor.ajay.app/) para saber os trechos patrocinados de cada vídeo do YouTube que você abre. Ele não envia o ID do vídeo: envia apenas os 5 primeiros caracteres de um hash SHA-256 dele, que muitos vídeos têm em comum, e escolhe o vídeo certo na resposta, no seu dispositivo. A solicitação não leva cookies nem referenciador. Como qualquer site, o servidor do SponsorBlock (e a Cloudflare, que ele usa) vê seu endereço IP; veja a [política de privacidade do SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). A resposta é mantida por uma hora, só na memória. A contagem de trechos pulados fica no seu dispositivo.

Com **Global Privacy Control** ativado (o padrão), o Chrome adiciona o sinal `Sec-GPC: 1` às solicitações que ele já faz, pedindo a cada site que não venda nem compartilhe seus dados. O sinal é igual para todo mundo e não carrega nenhuma informação sobre você. Você pode desativá-lo na página de configurações.

Com **Detectar impressão digital** ativado (o padrão), o Tracewall observa as páginas em busca de scripts que tentam reconhecer seu dispositivo sem cookies. Ele registra o site e o endereço do script no histórico do seu dispositivo, mantido por 90 dias como o resto do histórico, e nunca envia isso para lugar nenhum. Ele não muda o que a página vê. Com **Bloquear scripts de impressão digital automaticamente** ativado (o padrão), um script de uma empresa de rastreamento conhecida ou de um fornecedor de impressão digital que for pego passa a ser bloqueado em todos os sites; a lista de scripts bloqueados fica no seu dispositivo.

Com **Recusar avisos de cookies** ativado (o padrão), o Tracewall clica em "Recusar tudo" no aviso de consentimento de cookies de um site por você. É a mesma resposta que você poderia dar à mão: o site guarda sua recusa como faria normalmente. O Tracewall guarda apenas uma anotação, enquanto a aba estiver aberta, de que um aviso foi recusado naquela página, e uma contagem dos avisos recusados no seu dispositivo. Nenhuma das duas sai do seu dispositivo.

Com **Avisar sobre sites de golpe** ativado (o padrão), o Tracewall para as páginas de sites conhecidos de golpe, phishing e malware antes que carreguem e mostra um aviso no lugar. As listas desses sites vêm com a extensão, então a verificação acontece no seu dispositivo e nada é consultado on-line. Para que o aviso possa dizer o nome do site, o endereço que cada aba está abrindo fica na memória de sessão do navegador, um por aba, substituído pelo próximo e apagado quando a aba ou o navegador é fechado. **Continuar mesmo assim** libera esse site até você reiniciar o navegador. **Este site é seguro? Conte para nós** abre uma issue do GitHub já preenchida que cita só o site; nada é enviado a menos que você mesmo envie.

## Permissões

A permissão opcional de **notificações** só é pedida se você ativar **Resumo semanal** na página de configurações. O Tracewall então mostra uma notificação por semana com os seus próprios números da semana anterior, calculados no seu dispositivo, e devolve a permissão quando você desativa a opção.

A permissão opcional de **privacidade** só é pedida se você ativar uma das configurações de privacidade do Chrome na página de configurações (vazamentos de IP pelo WebRTC, cookies de terceiros, pings ao clicar em links, pré-carregamento de páginas). O Tracewall a usa apenas para mudar essas configurações e devolve o controle ao Chrome quando você as desativa ou desliga o Tracewall.


O Tracewall precisa de acesso aos sites que você visita para bloquear solicitações de anúncios e rastreadores, ocultar espaços de anúncios e registrar o que bloqueou. Esse acesso é usado só para esses fins, no seu dispositivo.

## Limited Use

O uso que o Tracewall faz das informações recebidas das APIs do Chrome segue a [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), incluindo os requisitos de Limited Use. A atividade de navegação é usada apenas para oferecer os recursos de bloqueio e histórico descritos acima, nunca é transferida a ninguém (exceto o prefixo do hash do ID de um vídeo do YouTube descrito acima, quando você ativa o pulo de patrocínios), nunca é lida por nenhuma pessoa além de você e nunca é vendida nem usada para publicidade.

## Código-fonte

O Tracewall é de código aberto sob a licença GPL-3.0. Você pode ver exatamente o que ele faz no repositório do projeto.

## Contato

Dúvidas ou preocupações: abra uma issue no repositório do projeto.
