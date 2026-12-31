# Perguntas frequentes

## O Tracewall é grátis? Qual é a pegadinha?

Ele é grátis e de código aberto (GPL-3.0). Não tem anúncios, nem plano pago, nem programa de "anúncios aceitáveis", nem conta, nem coleta de dados. Você pode ler cada linha do código neste repositório.

## O Tracewall coleta ou envia meus dados?

Não. Tudo o que ele registra (o que foi bloqueado, em qual site, quando) fica no seu navegador e é mantido por 90 dias. Não há servidores, análises nem contas. O único recurso que se conecta à internet é **Pular patrocínios em vídeos do YouTube**, que fica desativado até você ativá-lo; ele envia apenas os 5 primeiros caracteres de um hash do ID do vídeo, nunca o ID em si. Detalhes em [PRIVACY.md](PRIVACY.md).

## Por que o Chrome avisa que a extensão pode "ler e alterar todos os seus dados em todos os sites"?

Todo bloqueador de anúncios recebe esse aviso. Ele precisa de acesso a todos os sites para filtrar solicitações e ocultar os espaços de anúncios nas páginas que você visita. O Tracewall usa esse acesso só para isso, no seu dispositivo.

## Um site quebrou ou não carrega. O que eu faço?

Clique no ícone do Tracewall e escolha **Liberar este site** (ou **Liberar esta página** para só aquele endereço). O site recarrega sem bloqueio. Você pode gerenciar a lista em **Configurações**. Se um site popular quebrar, por favor [avise](https://github.com/aakashpatel1995/tracewall/issues/new/choose) para que as regras possam ser corrigidas.

## Ainda aparece um anúncio. Por quê?

O Tracewall usa as listas de filtros comunitárias EasyList e EasyPrivacy, atualizadas a cada versão. Alguns anúncios vêm dos próprios servidores do site e não dá para diferenciá-los do conteúdo. Use **Ocultar um elemento…** no pop-up para remover qualquer coisa que você não queira ver, e avise sobre o site.

## Ele bloqueia os anúncios de vídeo do YouTube ou da Twitch?

YouTube: sim. Os anúncios antes e durante os vídeos são removidos, e os quadros de anúncio ao lado do player ficam ocultos. Quando o YouTube tinha programado um anúncio, às vezes ele segura o vídeo por mais ou menos a duração dele, então você pode ver uma breve espera com a tela preta no lugar do anúncio. O YouTube muda com frequência: se os anúncios voltarem, use **Ainda vê anúncios neste site?** no pop-up. Twitch: os anúncios fazem parte da transmissão e não podem ser removidos, mas o Tracewall os silencia e cobre o player até a transmissão voltar. O Tracewall também pode pular os **trechos patrocinados** (publicidade lida pelo próprio criador) nos vídeos do YouTube, se você ativar essa opção.

## Qual a diferença entre o Tracewall e o uBlock Origin Lite?

O uBlock Origin Lite é um bloqueador excelente e muito eficiente, focado só em bloquear. O Tracewall bloqueia com listas comunitárias parecidas e acrescenta a parte que os bloqueadores costumam esconder: quais empresas rastreavam você, de onde, em quais sites, com um histórico, um relatório "Quem segue você", retrospectivas mensais e anuais, alertas de impressão digital e avisos de cookies recusados por você. Se você só quer bloquear, o uBlock Origin Lite é uma ótima escolha.

## Funciona em outros navegadores ou no celular?

- **Edge, Brave, Opera e Vivaldi:** instale pela Chrome Web Store. No Edge, abra a página da loja e permita extensões de outras lojas.
- **Firefox, em computadores e no Android:** [baixe no Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 ou mais recente; Firefox para Android 142 ou mais recente.
- **Safari, iPhone e iPad:** ainda não. O Safari exige um app separado, e as extensões dele não conseguem ver quais solicitações foram bloqueadas, então o histórico não funcionaria lá.
- **Android:** use o Firefox para Android (acima). O Chrome no Android não aceita extensões.

## Como levo meu histórico para outro computador?

Na página de histórico, use **Salvar backup** e depois **Restaurar backup** no outro computador. As configurações não vão junto.

## Onde faço uma pergunta ou sugiro um recurso?

Em [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Bugs vão para [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
