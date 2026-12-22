(function () {
  var isEnPath = /^\/en\/?$/.test(location.pathname);
  var lang = function () {
    if (isEnPath) {
      try {
        localStorage.setItem("cap-lang", "en");
        if (!localStorage.getItem("cap-moeda")) localStorage.setItem("cap-moeda", "USD");
      } catch (err) {}
      return "en";
    }
    var queryLang = new URLSearchParams(location.search).get("l");
    if (queryLang && /^(pt|en|es)$/.test(queryLang)) {
      try { localStorage.setItem("cap-lang", queryLang); } catch (err) {}
      return queryLang;
    }
    try { return localStorage.getItem("cap-lang") || "pt"; } catch (err) { return "pt"; }
  }();

  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;

  // Website UI translation dictionary [pt, en, es]
  var TRANSLATIONS = [["Carregando", "Loading", "Cargando"],["Pesquisar por...", "Search for...", "Buscar..."],["Abriram fila recentemente", "Recently opened queues", "Abrieron fila recientemente"],["Para você", "For you", "Para ti"],["Encontre por categoria", "Browse by category", "Busca por categoría"],["Meus serviços", "My services", "Mis servicios"],["Central de denúncias", "Report center", "Central de denuncias"],["Configurações", "Settings", "Configuración"],["Apoie a Capi", "Support Capi", "Apoya a Capi"],["Central", "Hub", "Central"],["Mais", "More", "Más"],["Ajuda", "Help", "Ayuda"],["CapiArte, artistas brasileiros", "CapiArte, Brazilian artists", "CapiArte, artistas brasileños"],["O que te traz à CapiArte?","What brings you to CapiArte?","¿Qué te trae a CapiArte?"],["Escolha e a gente te leva direto pro que importa.","Pick one and we will take you straight there.","Elige y te llevamos directo a lo que importa."],["Quero encomendar arte","I want to commission art","Quiero encargar arte"],["Ver artistas com a fila aberta agora.","See artists with open queues right now.","Ver artistas con la fila abierta ahora."],["Sou artista","I am an artist","Soy artista"],["Criar meu perfil e abrir minha fila.","Create my profile and open my queue.","Crear mi perfil y abrir mi fila."],["Só quero dar uma olhada","Just browsing","Solo quiero mirar"],["Abrir menu","Open menu","Abrir menú"],["Principal","Main","Principal"],["Explorar","Explore","Explorar"],["Estou com sorte","I'm feeling lucky","Voy a tener suerte"],["Para artistas","For artists","Para artistas"],["Buscar","Search","Buscar"],["Busque por artista, estilo ou cidade","Search by artist, style or city","Busca por artista, estilo o ciudad"],["Acompanhar pedido","Track order","Seguir pedido"],["Ativar novidades","Get news","Activar novedades"],["Novidades ativadas","News on","Novedades activadas"],["Minha conta de cliente","My client account","Mi cuenta de cliente"],["Minha conta","My account","Mi cuenta"],["Menu","Menu","Menú"],["Navegar","Browse","Navegar"],["Salvos","Saved","Guardados"],["Pra quem desenha","For those who draw","Para quien dibuja"],["Como funciona","How it works","Cómo funciona"],["Preço","Pricing","Precio"],["Meu painel","My dashboard","Mi panel"],["Criar meu perfil","Create my profile","Crear mi perfil"],["Entrar","Log in","Entrar"],["Sair","Log out","Salir"],["Nosso cantinho","Our little","Nuestro rinconcito"],["Brasileiro","Brazilian corner","brasileño"],["Do pedido à entrega","From order to delivery","Del pedido a la entrega"],["Cada etapa aparece pra você, do esboço ao arquivo final.","You see every stage, from sketch to final file.","Ves cada etapa, del boceto al archivo final."],["100% nacional","100% Brazilian","100% brasileño"],["Artistas e lojinhas do Brasil inteiro. Filtre pela sua cidade.","Artists and shops from all over Brazil. Filter by city.","Artistas y tiendas de todo Brasil. Filtra por ciudad."],["Abriram a fila agora","Just opened their queue","Abrieron la fila ahora"],["Encontre por estilo","Find by style","Busca por estilo"],["Pra você","For you","Para ti"],["Fila aberta","Open queue","Fila abierta"],["Chegaram agora","New here","Recién llegados"],["Recomendadas","Recommended","Recomendadas"],["Estado","State","Estado"],["Todo o Brasil","All of Brazil","Todo Brasil"],["Cidade","City","Ciudad"],["Todas as cidades","All cities","Todas las ciudades"],["Não sabe por onde começar? Embaralhe e a CapiArte te apresenta uma artista nacional.","Don't know where to start? Shuffle and CapiArte introduces you to a Brazilian artist.","¿No sabes por dónde empezar? Baraja y CapiArte te presenta una artista brasileña."],["Só fila aberta","Open queue only","Solo fila abierta"],["Estilo","Style","Estilo"],["Qualquer estilo","Any style","Cualquier estilo"],["Embaralhar","Shuffle","Barajar"],["Ver perfil","See profile","Ver perfil"],["Clique em embaralhar","Click shuffle","Haz clic en barajar"],["Ilustração","Illustration","Ilustración"],["Tokens de RPG","RPG tokens","Tokens de rol"],["Animação","Animation","Animación"],["Design e logos","Design & logos","Diseño y logos"],["Lojinhas","Shops","Tiendas"],["Comissões abertas","Commissions open","Comisiones abiertas"],["Fila lotada","Queue full","Fila llena"],["Fila fechada","Queue closed","Fila cerrada"],["Lista de espera","Waitlist","Lista de espera"],["Recomendação CapiArte","CapiArte pick","Recomendación CapiArte"],["Perfil próprio, fila organizada e pedidos em etapas. Feito por uma artista que já monta sites de comissão para outros artistas.","Your own profile, an organized queue and orders in stages. Made by an artist who builds commission websites for other artists.","Perfil propio, fila organizada y pedidos por etapas. Hecho por una artista que crea sitios de comisiones para otros artistas."],["Crie sua conta","Create your account","Crea tu cuenta"],["Monte sua vitrine","Set up your showcase","Arma tu vitrina"],["Receba pedidos","Get orders","Recibe pedidos"],["Você escolhe como paga a CapiArte","You choose how to pay CapiArte","Tú eliges cómo pagar a CapiArte"],["Em até 15 dias o endereço muda para ","Within 15 days the address changes to ","En hasta 15 días la dirección cambia a "],[" pra acompanhar."," to follow along."," para seguir las novedades."],[". Siga ",". Follow ",". Sigue a "],["Em breve o endereço muda para ","Soon the address changes to ","Pronto la dirección cambia a "],[" (até 25/12)."," (by Dec 25)."," (hasta el 25/12)."],[" ou siga "," or follow "," o sigue a "],[" no Instagram."," on Instagram."," en Instagram."],["💚 Apoiar pela vaquinha","💚 Support our fundraiser","💚 Apoyar la colecta"],["Vaquinha","Fundraiser","Colecta"],["Sua vitrine","Your showcase","Tu vitrina"],["Perfil, portfólio e lojinha num link só.","Profile, portfolio and shop in a single link.","Perfil, portafolio y tienda en un solo enlace."],["A CapiArte está temporariamente fechada","CapiArte is temporarily closed","CapiArte está cerrada temporalmente"],["Estamos fazendo mudanças para trazer algo mais original para a comunidade. Obrigada pela paciência e por todo o carinho 💚","We are making changes to bring something more original to the community. Thank you for your patience and all the love 💚","Estamos haciendo cambios para traer algo más original a la comunidad. ¡Gracias por la paciencia y todo el cariño 💚"],["Novidades no Instagram: ","News on Instagram: ","Novedades en Instagram: "],["Toda arte na CapiArte é feita por artistas, sem IA generativa. O desenvolvimento do site teve ajuda de ferramentas de IA para programação.","All art on CapiArte is made by artists, without generative AI. The site was developed with the help of AI programming tools.","Todo el arte en CapiArte está hecho por artistas, sin IA generativa. El desarrollo del sitio contó con ayuda de herramientas de IA para programación."],["É programador, designer ou artista e quer fazer parte desse projeto? Manda uma mensagem no Instagram da Capi!","Are you a developer, designer or artist and want to be part of this project? Send a message to Capi on Instagram!","¿Eres programador, diseñador o artista y quieres ser parte de este proyecto? ¡Manda un mensaje al Instagram de Capi!"],["Site em construção","Site under construction","Sitio en construcción"],["Entendi","Got it","Entendido"],["A CapiArte está em early access e está sujeita a alterações. Algumas coisas podem mudar enquanto a gente arruma a casa.","CapiArte is in early access and subject to change. Some things may change while we tidy up the place.","CapiArte está en acceso anticipado y sujeta a cambios. Algunas cosas pueden cambiar mientras ordenamos la casa."],["/mês","/month","/mes"],["Os 3 primeiros meses são por nossa conta.","The first 3 months are on us.","Los 3 primeros meses van por nuestra cuenta."],["Cancele quando quiser.","Cancel anytime.","Cancela cuando quieras."],["Acompanhe seu pedido","Track your order","Sigue tu pedido"],["Digite o código que você recebeu ao encomendar.","Type the code you got when ordering.","Escribe el código que recibiste al encargar."],["Código do pedido","Order code","Código del pedido"],["Acompanhar","Track","Seguir"],[", feita no Brasil para quem desenha.",", made in Brazil for people who draw.",", hecha en Brasil para quien dibuja."],["Privacidade e termos","Privacy and terms","Privacidad y términos"],["Site feito por","Website made by","Sitio hecho por"],["Fazer um pedido","Place an order","Hacer un pedido"],["Ver lojinha","See shop","Ver tienda"],["Mandar mensagem","Send a message","Enviar mensaje"],["Compartilhar","Share","Compartir"],["Avisar quando abrir vaga","Notify me when a slot opens","Avisarme cuando haya cupo"],["Notificações ativadas","Notifications on","Notificaciones activadas"],["Portfólio","Portfolio","Portafolio"],["Tabela de preços","Price list","Lista de precios"],["Sobre","About","Sobre mí"],["Desenho / não desenho","Will draw / won’t draw","Dibujo / no dibujo"],["Lojinha","Shop","Tienda"],["Pôr no carrinho","Add to cart","Añadir al carrito"],["Esgotado","Sold out","Agotado"],["Digital","Digital","Digital"],["Físico","Physical","Físico"],["Carrinho","Cart","Carrito"],["Seu carrinho","Your cart","Tu carrito"],["O carrinho está vazio.","Your cart is empty.","El carrito está vacío."],["Aplicar","Apply","Aplicar"],["Enviar pedido da lojinha","Send shop order","Enviar pedido de la tienda"],["Seu nome","Your name","Tu nombre"],["Discord, Instagram ou e-mail","Discord, Instagram or e-mail","Discord, Instagram o e-mail"],["Endereço de entrega ou combinar retirada","Shipping address or pickup arrangement","Dirección de envío o retiro"],["Observação (opcional)","Note (optional)","Observación (opcional)"],["Cupom (opcional)","Coupon (optional)","Cupón (opcional)"],["Cupom de desconto (opcional)","Discount coupon (optional)","Cupón de descuento (opcional)"],["Conferir","Check","Verificar"],["O que você quer?","What do you want?","¿Qué quieres?"],["Quantos personagens?","How many characters?","¿Cuántos personajes?"],["Qual personagem seu?","Which of your characters?","¿Cuál de tus personajes?"],["Conte a ideia","Describe your idea","Cuenta la idea"],["Links das referências","Reference links","Enlaces de referencias"],["A artista fala com você por aqui.","The artist will contact you here.","La artista te contacta por aquí."],["Pela CapiArte","Through CapiArte","Por CapiArte"],["Direto com a artista","Directly with the artist","Directo con la artista"],["Voltar","Back","Volver"],["Continuar","Continue","Continuar"],["Enviar pedido","Send order","Enviar pedido"],["Pedido enviado!","Order sent!","¡Pedido enviado!"],["Copiar código","Copy code","Copiar código"],["Você só paga depois que a artista aceitar o pedido. Ao enviar, você recebe um código para acompanhar cada etapa.","You only pay after the artist accepts the order. You get a code to follow every stage.","Solo pagas después de que la artista acepte el pedido. Recibes un código para seguir cada etapa."],["Feedbacks","Reviews","Reseñas"],["cliente verificado","verified client","cliente verificado"],["Enviar feedback","Send review","Enviar reseña"],["Como foi a experiência?","How was it?","¿Cómo fue la experiencia?"],["Código do pedido (opcional)","Order code (optional)","Código del pedido (opcional)"],["Ele aparece aqui depois que a artista aprovar.","It shows up here after the artist approves it.","Aparece aquí cuando la artista lo apruebe."],["Chat da comunidade","Community chat","Chat de la comunidad"],["Cupons","Coupons","Cupones"],["Cartão fidelidade","Loyalty card","Tarjeta de fidelidad"],["Ranking de clientes","Client ranking","Ranking de clientes"],["Cada comissão entregue vale um carimbo.","Each delivered commission earns a stamp.","Cada comisión entregada vale un sello."],["Criar conta de cliente","Create client account","Crear cuenta de cliente"],["Escreva no chat","Write in the chat","Escribe en el chat"],["Enviar","Send","Enviar"],["Entre na sua conta de cliente","Log in to your client account","Entra en tu cuenta de cliente"],[" para conversar."," to chat."," para conversar."],["Como funciona","How it works","Cómo funciona"],["Sua conta de cliente","Your client account","Tu cuenta de cliente"],["Criar conta","Sign up","Crear cuenta"],["E-mail","E-mail","E-mail"],["Senha","Password","Contraseña"],["Junte seus pedidos num lugar só, ganhe carimbos no cartão fidelidade das artistas, desbloqueie insígnias e converse com quem desenha pra você.","Keep all your orders in one place, earn loyalty stamps, unlock badges and chat with the artists who draw for you.","Junta tus pedidos en un solo lugar, gana sellos de fidelidad, desbloquea insignias y conversa con quien dibuja para ti."],["Meus pedidos","My orders","Mis pedidos"],["Cartões e insígnias","Cards & badges","Tarjetas e insignias"],["Personagens","Characters","Personajes"],["Mensagens","Messages","Mensajes"],["Meu perfil","My profile","Mi perfil"],["Juntar um pedido antigo","Add an older order","Juntar un pedido antiguo"],["Juntar à conta","Add to account","Juntar a la cuenta"],["Ver etapas","See stages","Ver etapas"],["Insígnias da CapiArte","CapiArte badges","Insignias de CapiArte"],["Seus personagens","Your characters","Tus personajes"],["Novo personagem","New character","Nuevo personaje"],["Salvar ficha","Save sheet","Guardar ficha"],["Fechar","Close","Cerrar"],["Nome","Name","Nombre"],["Espécie","Species","Especie"],["Pronomes","Pronouns","Pronombres"],["Descrição","Description","Descripción"],["Ficha pública no meu perfil","Public sheet on my profile","Ficha pública en mi perfil"],["Guardar entrada","Save entry","Guardar entrada"],["Pública","Public","Pública"],["Editar","Edit","Editar"],["Apagar","Delete","Borrar"],["Salvar perfil","Save profile","Guardar perfil"],["Sobre você","About you","Sobre ti"],["Ver meu perfil público","See my public profile","Ver mi perfil público"],["Escolha uma conversa.","Pick a conversation.","Elige una conversación."],["Escreva uma mensagem","Write a message","Escribe un mensaje"],["Você","You","Tú"],["Artistas favoritas","Favorite artists","Artistas favoritas"],["Comunidade","Community","Comunidad"],["Explorar artistas","Explore artists","Explorar artistas"],["Agora em:","Now at:","Ahora en:"],["Deixar feedback","Leave a review","Dejar reseña"],["Na fila","In queue","En la fila"],["Esboço","Sketch","Boceto"],["Cor","Color","Color"],["Entregue","Delivered","Entregado"],["Recebido","Received","Recibido"],["Preparando","Preparing","Preparando"],["Enviado","Shipped","Enviado"],["Trocas","Art trades","Intercambios"],["Troca de artes","Art trades","Intercambio de arte"],["Personagens esperando arte","Characters waiting for art","Personajes esperando arte"],["Trocas recentes","Recent trades","Intercambios recientes"],["Embaralhar","Shuffle","Barajar"],["Revide","Revenge","Revancha"],["Rascunho","Sketch","Boceto"],["Colorido","Colored","Coloreado"],["Acabada","Finished","Terminada"],["Early access","Early access","Acceso anticipado"],["A CapiArte está abrindo aos poucos","CapiArte is opening little by little","CapiArte está abriendo poco a poco"],["As primeiras artistas estão montando seus perfis. Se você recebeu um código de acesso, digite aqui.","The first artists are setting up their profiles. If you got an access code, type it here.","Las primeras artistas están armando sus perfiles. Si recibiste un código de acceso, escríbelo aquí."],["Entrar com código","Enter with code","Entrar con código"],["Entrar com e-mail e senha","Log in with e-mail and password","Entrar con e-mail y contraseña"],["Já tem perfil? ","Already have a profile? ","¿Ya tienes perfil? "],["Quer um código? Fale com a gente: siga ","Want a code? Talk to us: follow ","¿Quieres un código? Habla con nosotros: sigue a "],["Código aceito","Code accepted","Código aceptado"],["Criar meu perfil agora","Create my profile now","Crear mi perfil ahora"],["Só explorar","Just explore","Solo explorar"],["Código de acesso","Access code","Código de acceso"],["Comissão","Commission","Comisión"],["Você escolhe o plano e pode trocar depois.","You pick the plan and can switch later.","Eliges el plan y puedes cambiarlo después."],["Medalhas","Medals","Medallas"],["Estreante","Newcomer","Debutante"],["Medalha de bronze","Bronze medal","Medalla de bronce"],["Medalha de prata","Silver medal","Medalla de plata"],["Medalha de ouro","Gold medal","Medalla de oro"],["Medalha de platina","Platinum medal","Medalla de platino"],["Chegou agora na CapiArte","Just arrived on CapiArte","Acaba de llegar a CapiArte"],["Cartões e medalhas","Cards & medals","Tarjetas y medallas"]];

  // Website UI regex pattern translations [pattern, en, es]
  var PATTERNS = [[/^Comunidade de (.+)$/,"Community of $1","Comunidad de $1"],[/^Site completo de (.+)$/,"$1's full website","Sitio completo de $1"],[/^(\d+) de (\d+) vagas ocupadas$/,"$1 of $2 slots taken","$1 de $2 cupos ocupados"],[/^Deixe seu feedback para (.+)$/,"Leave a review for $1","Deja tu reseña para $1"],[/^Feedbacks ★ (.+)$/,"Reviews ★ $1","Reseñas ★ $1"],[/^No (\d+)º carimbo: (.+)$/,"Stamp #$1: $2","Sello n.º $1: $2"],[/^(\d+) comiss(?:ão|ões)$/,"$1 commission(s)","$1 comisión(es)"],[/^acaba em (.+)$/,"ends in $1","termina en $1"],[/^Na CapiArte desde (.+)$/,"On CapiArte since $1","En CapiArte desde $1"],[/^Diário de (.+)$/,"$1's journal","Diario de $1"],[/^📖 Diário de (.+)$/,"📖 $1's journal","📖 Diario de $1"],[/^últimas (\d+)$/,"last $1","últimas $1"],[/^Etapa (\d+)\/(\d+)$/,"Step $1/$2","Paso $1/$2"],[/^Desenhar (.+)$/,"Draw $1","Dibujar a $1"],[/^(\d+) comiss(?:ão|ões) (?:entregue|entregues) • (\d+) feedbacks? recebidos?$/,"$1 commission(s) delivered • $2 review(s) received","$1 comisión(es) entregada(s) • $2 reseña(s) recibida(s)"]];

  var langIdx = lang === "en" ? 1 : lang === "es" ? 2 : 0;
  var dictionary = {};
  TRANSLATIONS.forEach(function (entry) { dictionary[entry[0]] = entry[langIdx]; });

  function translate(text) {
    var trimmed = text.trim();
    if (!trimmed) return null;
    if (dictionary[trimmed] !== undefined) return text.replace(trimmed, dictionary[trimmed]);
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(trimmed)) return text.replace(trimmed, trimmed.replace(PATTERNS[i][0], PATTERNS[i][langIdx]));
    }
    return null;
  }

  function walkAndTranslate(root) {
    if (!langIdx) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentNode;
        return parent && /^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.nodeName) || node._translated
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    var node, nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (textNode) {
      var translated = translate(textNode.nodeValue);
      if (translated !== null) textNode.nodeValue = translated;
      textNode._translated = 1;
    });
    (root.querySelectorAll ? root.querySelectorAll("[placeholder],[aria-label],[title]") : []).forEach(function (elem) {
      ["placeholder", "aria-label", "title"].forEach(function (attr) {
        var val = elem.getAttribute(attr);
        if (val) {
          var translated = translate(val);
          if (translated !== null) elem.setAttribute(attr, translated);
        }
      });
    });
  }

  if (langIdx) {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type === "characterData") {
          if (!mutation.target._translated) {
            var translated = translate(mutation.target.nodeValue);
            mutation.target._translated = 1;
            if (translated !== null) mutation.target.nodeValue = translated;
          }
          return;
        }
        mutation.addedNodes.forEach(function (node) {
          if (node.nodeType === 1) walkAndTranslate(node);
          else if (node.nodeType === 3 && !node._translated) {
            var translated = translate(node.nodeValue);
            node._translated = 1;
            if (translated !== null) node.nodeValue = translated;
          }
        });
      });
    });
    var startObserver = function () {
      walkAndTranslate(document.body);
      observer.observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startObserver);
    else startObserver();
  }

  function fetchExchangeRates() {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem("cap-cambio") || "null"); } catch (err) {}
    if (cached && Date.now() - (cached.salvo || 0) < 12 * 36e5) return Promise.resolve(cached);
    return CAP.api("/api/cambio").then(function (rates) {
      rates.salvo = Date.now();
      try { localStorage.setItem("cap-cambio", JSON.stringify(rates)); } catch (err) {}
      return rates;
    });
  }

  if (CAP.currency() !== "BRL") fetchExchangeRates().catch(function () {});

  function mountSelector() {
    var drawer = document.querySelector(".gaveta");
    var nav = innerWidth <= 700 && drawer ? drawer : document.querySelector(".acoes-topo") || document.querySelector(".topo nav");
    if (!nav || document.getElementById("lingua")) return;
    var select = CAP.el("select", {
      id: "lingua",
      className: "lingua",
      "aria-label": "Idioma e moeda"
    }, ["pt", "en", "es"].reduce(function (options, code) {
      return options.concat(["BRL", "USD", "EUR"].map(function (cur) {
        return CAP.el("option", {
          value: code + "|" + cur,
          text: (code === "pt" ? "🇧🇷 " : "") + code.toUpperCase() + " · " + { BRL: "R$", USD: "US$", EUR: "€" }[cur]
        });
      }));
    }, []));
    select.value = lang + "|" + CAP.currency();
    if (!select.value) select.value = "pt|BRL";
    select.onchange = function () {
      var parts = select.value.split("|");
      try {
        localStorage.setItem("cap-lang", parts[0]);
        localStorage.setItem("cap-moeda", parts[1]);
      } catch (err) {}
      (parts[1] === "BRL" ? Promise.resolve() : fetchExchangeRates()).catch(function () {}).then(function () {
        var url = new URL(location.href);
        url.searchParams.delete("l");
        if (parts[0] === "en" && /^\/?$/.test(url.pathname)) url.pathname = "/en";
        else if (parts[0] !== "en" && /^\/en\/?$/.test(url.pathname)) url.pathname = "/";
        location.href = url.toString();
      });
    };
    select._translated = 1;
    if (nav === drawer) {
      select.style.margin = "6px 10px 12px";
      nav.insertBefore(select, nav.firstChild);
    } else if (innerWidth <= 700) {
      select.classList.add("mini");
      nav.insertBefore(select, nav.firstChild);
    } else {
      nav.insertBefore(select, nav.firstChild);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSelector);
  else mountSelector();

  window.CAP_LANG = lang;
})();
