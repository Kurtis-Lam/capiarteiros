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

  // Entries without a Spanish column fall back to Portuguese. {1}, {2}... mark dynamic values.
  TRANSLATIONS = TRANSLATIONS.concat([
    ["Começa em {1}", "Starts in {1}"],
    ["Acaba em {1}", "Ends in {1}"],
    ["{1} artista(s) no {2} • {3} no {4}", "{1} artist(s) on {2} • {3} on {4}"],
    ["Agora em: {1}.", "Now at: {1}."],
    ["com", "with"],
    ["{1} (Recomendação CapiArte)", "{1} (CapiArte pick)"],
    ["Arte {1} de {2}", "Artwork {1} by {2}"],
    ["arte {1}", "artwork {1}"],
    ["+ nova arte", "+ new artwork"],
    ["• pedido feito {1}", "• ordered {1}"],
    ["CapiArte — artistas brasileiros, comissões abertas", "CapiArte — Brazilian artists, open commissions"],
    ["Seja bem-vind@ à CapiArte. De brasileiros para brasileiros!", "Welcome to CapiArte. By Brazilians, for Brazilians!"],
    ["Seu perfil nasce na hora, com o link capiarte.com.br/seunome.", "Your profile is live right away, at capiarte.com.br/yourname."],
    ["Portfólio, tabela de preços, o que você desenha ou não e quantas vagas quer abrir.", "Portfolio, price list, what you will and won't draw, and how many slots to open."],
    ["No painel, no celular e no seu Discord. Você move as etapas e o cliente acompanha.", "In your dashboard, on your phone and in your Discord. You move the stages and the client follows along."],
    ["Cada pedido anda em etapas que o cliente vê", "Every order moves through stages the client can see"],
    ["Chega de \"e aí, como tá meu desenho?\" no direct.", "No more \"so how is my drawing going?\" in your DMs."],
    ["Fila que se atualiza sozinha", "A queue that updates itself"],
    ["Você define as vagas. Lotou, o perfil mostra \"lotada\" e para de aceitar pedidos. Abriu de novo, quem te segue recebe notificação.", "You set the slots. When they fill up, your profile shows \"full\" and stops taking orders. When you reopen, followers get a notification."],
    ["Feedbacks que você aprova", "Reviews you approve"],
    ["Nada aparece no seu perfil sem você aprovar. E só você vê os seus.", "Nothing shows on your profile without your approval. Only you see the pending ones."],
    ["Aviso no Discord", "Discord alerts"],
    ["Pedido novo chega no seu servidor com as referências.", "New orders arrive in your server with the references."],
    ["Tudo num lugar só", "Everything in one place"],
    ["Pedidos, fila e conversa com o cliente no seu painel.", "Orders, queue and client chat in your dashboard."],
    ["Contra IA generativa", "Against generative AI"],
    ["Aqui só entra arte desenhada por gente. Nenhuma arte é usada para treinar IA.", "Only art drawn by people. No art is used to train AI."],
    ["Notificações no celular", "Phone notifications"],
    ["Pedido novo, feedback novo, fila aberta. Instale a CapiArte na tela inicial como um app.", "New order, new review, open queue. Add CapiArte to your home screen like an app."],
    ["Seu link na bio", "Your link in bio"],
    ["capiarte.com.br/seunome, pronto pro Instagram, X, TikTok e Twitch.", "capiarte.com.br/yourname, ready for Instagram, X, TikTok and Twitch."],
    ["Criar meu perfil grátis", "Create my free profile"],
    ["Ex.: 3F9A1C0B2E", "E.g. 3F9A1C0B2E"],
    ["{1} arte{2} de {3} artista{4}", "{1} artwork{2} by {3} artist{4}"],
    ["Ver perfil de {1}", "See {1}'s profile"],
    ["Arte de {1}", "Art by {1}"],
    ["desde {1}", "from {1}"],
    ["Saiu {1}!", "You got {1}!"],
    ["Nenhuma fila aberta neste momento. Ative as novidades no sininho para saber quando abrir.", "No open queues right now. Turn on news with the bell to know when one opens."],
    ["(Recomendação CapiArte)", "(CapiArte pick)"],
    ["Nada salvo ainda", "Nothing saved yet"],
    ["Nada com esse filtro", "Nothing matches this filter"],
    ["As primeiras artes estão chegando", "The first artworks are on their way"],
    ["Toque no coração de uma arte para guardar aqui.", "Tap the heart on an artwork to keep it here."],
    ["Tente outra busca ou tire um filtro.", "Try another search or remove a filter."],
    ["A CapiArte acabou de abrir. Que tal ser uma das primeiras artistas?", "CapiArte just opened. Want to be one of the first artists?"],
    ["Tirar dos salvos", "Remove from saved"],
    ["Salvar arte de {1}", "Save art by {1}"],
    ["Tirar dos salvos arte de {1}", "Remove art by {1} from saved"],
    ["Arte salva!", "Art saved!"],
    ["Saiu dos salvos.", "Removed from saved."],
    ["Ninguém com esse filtro agora. Tire um dos filtros e tente de novo.", "Nobody matches right now. Remove a filter and try again."],
    ["As primeiras artistas ainda estão chegando.", "The first artists are still arriving."],
    ["Embaralhar de novo", "Shuffle again"],
    ["As novidades já estão ativadas.", "News is already on."],
    ["Pronto! Você vai receber as novidades.", "Done! You will get the news."],
    ["Privacidade e termos — CapiArte", "Privacy and terms — CapiArte"],
    ["Rascunho para revisão. Versão de dezembro de 2026.", "Draft for review. December 2026 version."],
    ["Sua arte é sua", "Your art is yours"],
    ["Você mantém todos os direitos sobre o que publica. A CapiArte guarda as imagens com o recorte e o tamanho que você escolhe ao publicar, em formato WEBP para o site abrir rápido, e nunca usa nenhuma arte para treinar inteligência artificial.", "You keep all rights to what you publish. CapiArte stores images with the crop and size you choose when publishing, as WEBP so the site loads fast, and never uses any art to train artificial intelligence."],
    ["Sem IA generativa", "No generative AI"],
    ["É proibido publicar arte criada com IA generativa. Perfis que fizerem isso são removidos.", "Publishing art made with generative AI is forbidden. Profiles that do it are removed."],
    ["Quais dados guardamos", "What data we keep"],
    ["Artistas: nome artístico, e-mail, senha (guardada de forma cifrada), informações do perfil e imagens enviadas.", "Artists: artist name, e-mail, password (stored encrypted), profile details and uploaded images."],
    ["Clientes: nome e contato informados no pedido, para a artista falar com você. Esses dados só aparecem para a artista do pedido.", "Clients: the name and contact given in an order, so the artist can reach you. Only that order's artist sees them."],
    ["Conta de cliente (opcional): nome, e-mail, senha (cifrada), foto, pronomes, bio, fichas de personagem e diário. Fichas e entradas marcadas como públicas aparecem no seu perfil público, que pode ser escondido a qualquer momento.", "Client account (optional): name, e-mail, password (encrypted), photo, pronouns, bio, character sheets and journal. Sheets and entries marked public appear on your public profile, which you can hide at any time."],
    ["Comunidade: mensagens do chat de cada artista (públicas no perfil dela) e mensagens privadas, que só você e a artista leem. Ranking, carimbos e saldo ficam com cada artista.", "Community: each artist's chat messages (public on their profile) and private messages, which only you and the artist read. Ranking, stamps and balance stay with each artist."],
    ["Lojinha: itens comprados e endereço de entrega, só para a artista da compra.", "Shop: items bought and shipping address, only for that purchase's artist."],
    ["Feedbacks: nome e texto. Só aparecem no perfil depois que a artista aprova.", "Reviews: name and text. They only appear on the profile after the artist approves them."],
    ["Notificações: um endereço técnico do seu navegador, só se você ativar. Dá para desativar a qualquer momento.", "Notifications: a technical address from your browser, only if you turn them on. You can turn them off at any time."],
    ["Seus direitos (LGPD)", "Your rights (LGPD, Brazil's data protection law)"],
    ["Você pode pedir uma cópia dos seus dados, corrigir ou apagar sua conta quando quiser, escrevendo para o contato abaixo.", "You can ask for a copy of your data, correct it or delete your account whenever you want, using the contact below."],
    ["Contato", "Contact"],
    ["Fale com a CapiArte pelo Instagram", "Reach CapiArte on Instagram"],
    ["Entrar na CapiArte", "Log in to CapiArte"],
    ["Criar perfil", "Create profile"],
    ["Seu perfil nasce agora", "Your profile starts now"],
    ["A CapiArte está em early access. Cada código cria um perfil.", "CapiArte is in early access. Each code creates one profile."],
    ["Seu link", "Your link"],
    ["Só letras e números. Dá pra trocar depois no painel.", "Letters and numbers only. You can change it later in the dashboard."],
    ["Resumo dos termos.", "Terms summary."],
    ["Você mantém todos os direitos sobre a sua arte. A CapiArte guarda suas imagens com o recorte e o tamanho que você escolhe e nunca usa nada para treinar inteligência artificial.", "You keep all rights to your art. CapiArte stores your images with the crop and size you choose and never uses anything to train artificial intelligence."],
    ["É proibido publicar arte feita com IA generativa. Perfis com arte gerada são removidos.", "Publishing art made with generative AI is forbidden. Profiles with generated art are removed."],
    ["Seus dados (nome, e-mail e o que você preencher no perfil) servem só para o funcionamento da plataforma. Você pode pedir para apagar sua conta e seus dados quando quiser.", "Your data (name, e-mail and whatever you put on your profile) is only used to run the platform. You can ask to delete your account and data whenever you want."],
    ["Ler termos e política de privacidade completos", "Read the full terms and privacy policy"],
    ["Li e aceito os termos e a política de privacidade.", "I have read and accept the terms and privacy policy."],
    ["Bem-vinda de volta", "Welcome back"],
    ["Quer encomendar arte?", "Want to commission art?"],
    ["Entre ou crie sua conta de cliente", "Log in or create your client account"],
    ["Etapa {1}/{2}", "Step {1}/{2}"],
    ["Digite seu código de acesso.", "Type your access code."],
    ["Escreva seu nome artístico.", "Type your artist name."],
    ["O link precisa ter pelo menos 3 letras ou números.", "The link needs at least 3 letters or numbers."],
    ["Confira o e-mail: falta o @ ou o domínio.", "Check the e-mail: the @ or the domain is missing."],
    ["A senha precisa ter pelo menos 8 caracteres.", "The password needs at least 8 characters."],
    ["Marque que aceita os termos para criar o perfil.", "Accept the terms to create the profile."],
    ["Criando...", "Creating..."],
    ["Minha conta — CapiArte", "My account — CapiArte"],
    ["Como quer ser chamada(o)?", "What should we call you?"],
    ["Pelo menos 8 caracteres.", "At least 8 characters."],
    ["Li e aceito os", "I have read and accept the"],
    ["termos e a política de privacidade", "terms and privacy policy"],
    ["É artista?", "Are you an artist?"],
    ["Entre no seu painel", "Go to your dashboard"],
    ["Trocar foto de perfil", "Change profile photo"],
    ["Fez um pedido sem estar com a conta aberta? Cole o código que a artista mandou.", "Ordered without being logged in? Paste the code the artist sent you."],
    ["Código", "Code"],
    ["Sua medalha sobe com as comissões que você recebe e os feedbacks que deixa, somando todas as artistas.", "Your medal goes up with the commissions you receive and the reviews you leave, across all artists."],
    ["Monte a ficha dos seus OCs uma vez e escolha o personagem na hora de pedir. Fichas públicas aparecem no seu perfil e recebem curtidas da comunidade.", "Set up your OC sheets once and pick the character when ordering. Public sheets appear on your profile and get likes from the community."],
    ["Conversas", "Conversations"],
    ["ela/dela, ele/dele, elu/delu...", "she/her, he/him, they/them..."],
    ["Seus OCs, o que gosta de encomendar...", "Your OCs, what you like to commission..."],
    ["Com foto, pronomes e bio você ganha a insígnia Identidade.", "Add a photo, pronouns and bio to earn the Identity badge."],
    ["Esconder meu perfil público (fichas, insígnias e artistas com quem encomendei)", "Hide my public profile (sheets, badges and artists I have ordered from)"],
    ["Apoiar a CapiArte", "Support CapiArte"],
    ["Perfil — CapiArte", "Profile — CapiArte"],
    ["Abrindo o perfil...", "Opening the profile..."],
    ["Apoie a CapiArte", "Support CapiArte"],
    ["A CapiArte é feita por uma artista, sem investidor e sem anúncio. Toda doação vai direto pra manter o site no ar e abrir espaço pra mais artistas brasileiras.", "CapiArte is built by one artist, with no investors and no ads. Every donation goes straight to keeping the site online and making room for more Brazilian artists."],
    ["Servidor e domínio", "Server and domain"],
    ["Guardar as artes e manter tudo rápido.", "Storing the art and keeping everything fast."],
    ["Mais funções", "More features"],
    ["App e o que a comunidade pedir.", "An app and whatever the community asks for."],
    ["Artistas nacionais", "Brazilian artists"],
    ["Mais divulgação pras lojinhas e perfis daqui.", "More promotion for local shops and profiles."],
    ["Apoiar pela vaquinha", "Support our fundraiser"],
    ["Compartilhar a vaquinha também ajuda muito.", "Sharing the fundraiser helps a lot too."],
    ["Troca de artes — CapiArte", "Art trades — CapiArte"],
    ["Meus OCs", "My OCs"],
    ["Artistas desenhando os personagens umas das outras. Escolha um OC, desenhe do seu jeito e publique. Quem recebe pode revidar.", "Artists drawing each other's characters. Pick an OC, draw it your way and publish. Whoever receives it can get revenge."],
    ["Só artistas com perfil na CapiArte participam.", "Only artists with a CapiArte profile can take part."],
    ["Só arte feita à mão por você. Nada de IA generativa ou traço por cima de arte alheia.", "Only art you made by hand. No generative AI and no tracing over someone else's art."],
    ["Pontos: rascunho 1, lineart 2, colorido 3, acabada 4, cenário +2.", "Points: sketch 1, lineart 2, colored 3, finished 4, background +2."],
    ["Nos eventos, só conta ponto quem desenha alguém do outro time.", "In events, you only score by drawing someone on the other team."],
    ["Carregando...", "Loading..."],
    ["Acompanhar pedido — CapiArte", "Track order — CapiArte"],
    ["Seu código", "Your code"],
    ["pedido feito {1}", "ordered {1}"],
    ["Agora em: {1}", "Now at: {1}"],
    ["Buscando...", "Searching..."],
    ["A artista não vai poder fazer este pedido.", "The artist cannot take on this order."],
    ["Este pedido foi arquivado pela artista.", "The artist archived this order."],
    ["Entregue! Que tal deixar um feedback para a artista?", "Delivered! How about leaving the artist a review?"],
    ["Seu código {1} cria um perfil de artista. Ele fica guardado neste navegador até você usar.", "Your code {1} creates an artist profile. It stays saved in this browser until you use it."],
    ["agora", "now"],
    ["{1} min atrás", "{1} min ago"],
    ["{1} h atrás", "{1} h ago"],
    ["{1} dia(s) atrás", "{1} day(s) ago"],
    ["Acesso antecipado", "Early access"],
    ["Bem-vinda(o) à CapiArte!", "Welcome to CapiArte!"],
    ["Na prévia a central não abre. No site publicado, este botão abre a administração.", "The hub does not open in preview. On the live site, this button opens the admin area."],
    ["Não foi possível concluir. Tente de novo.", "Could not complete that. Try again."],
    ["Sem conexão com a CapiArte. Confira sua internet.", "Cannot reach CapiArte. Check your connection."],
    ["Seu navegador não aceita notificações.", "Your browser does not support notifications."],
    ["Neste aparelho, instale a CapiArte na tela inicial para receber notificações.", "On this device, add CapiArte to your home screen to get notifications."],
    ["As notificações ficaram bloqueadas. Libere nas configurações do navegador.", "Notifications are blocked. Allow them in your browser settings."],
    ["As notificações ainda estão sendo configuradas. Tente mais tarde.", "Notifications are still being set up. Try later."],
    ["Platina", "Platinum"],
    ["Ouro", "Gold"],
    ["Prata", "Silver"],
    ["platina", "platinum"],
    ["ouro", "gold"],
    ["prata", "silver"],
    ["bronze", "bronze"],
    ["Próxima: {1} (falta {2})", "Next: {1} ({2} to go)"],
    ["Próxima: {1} (faltam {2})", "Next: {1} ({2} to go)"],
    ["Medalha de {1}: {2}", "{1} medal: {2}"],
    ["Medalha de {1}", "{1} medal"],
    ["Cartão fidelidade: {1} de {2} carimbos", "Loyalty card: {1} of {2} stamps"],
    ["{1} comissão recebida", "{1} commission received"],
    ["{1} comissões recebidas", "{1} commissions received"],
    ["{1} feedback deixado", "{1} review left"],
    ["{1} feedbacks deixados", "{1} reviews left"],
    ["{1} comissão entregue", "{1} commission delivered"],
    ["{1} comissões entregues", "{1} commissions delivered"],
    ["{1} feedback recebido", "{1} review received"],
    ["{1} feedbacks recebidos", "{1} reviews received"],
    ["2 comissões e 2 feedbacks", "2 commissions and 2 reviews"],
    ["3 comissões e 3 feedbacks", "3 commissions and 3 reviews"],
    ["5 comissões e 5 feedbacks", "5 commissions and 5 reviews"],
    ["Sem medalha ainda", "No medal yet"],
    ["Perfil não encontrado", "Profile not found"],
    ["Esse link está incompleto.", "This link is incomplete."],
    ["Imagem em tela cheia", "Full-screen image"],
    ["Talvez a pessoa tenha deixado o perfil privado.", "They may have made their profile private."],
    ["Nenhum personagem público ainda.", "No public characters yet."],
    ["Ainda sem comissões entregues.", "No delivered commissions yet."],
    ["Abrindo a ficha...", "Opening the sheet..."],
    ["Entre na sua conta de cliente para curtir.", "Log in to your client account to like."],
    ["Ver referência em tela cheia", "View reference full screen"],
    ["Nenhuma entrada pública.", "No public entries."],
    ["Não deu para abrir \"{1}\". Confira se é PNG, JPG, WEBP ou GIF.", "Could not open \"{1}\". Check that it is PNG, JPG, WEBP or GIF."],
    ["Vai publicar com {1} × {2} px, em WEBP (arquivo leve, sem perder qualidade visível).", "Will publish at {1} × {2} px, as WEBP (small file, no visible quality loss)."],
    ["Grande (4096 px)", "Large (4096 px)"],
    ["Média (2560 px)", "Medium (2560 px)"],
    ["Leve (1600 px)", "Light (1600 px)"],
    ["Tamanho original", "Original size"],
    ["Prévia do recorte. Arraste para mover.", "Crop preview. Drag to move."],
    ["Proporção", "Ratio"],
    ["Tamanho máximo", "Maximum size"],
    ["Publicar", "Publish"],
    ["Publicar todas assim", "Publish all like this"],
    ["Pular esta", "Skip this one"],
    ["Fechar editor", "Close editor"],
    ["Tamanho ao publicar", "Published size"],
    ["Editar imagem", "Edit image"],
    ["GIF vai do jeito que está, para manter a animação (sem recorte).", "GIFs are uploaded as they are to keep the animation (no cropping)."],
    ["Ajustar imagem", "Adjust image"],
    ["Publicando...", "Publishing..."],
    ["Na CapiArte desde {1}", "On CapiArte since {1}"],
    ["Pedido com {1} juntado à sua conta!", "Order with {1} added to your account!"],
    ["{1} comissão(ões)", "{1} commission(s)"],
    ["{1} compra(s)", "{1} purchase(s)"],
    ["saldo {1}", "balance {1}"],
    ["{1}º no ranking", "#{1} in the ranking"],
    ["No {1}º carimbo: {2}", "Stamp #{1}: {2}"],
    ["Diga oi para {1}! Só vocês duas(dois) leem esta conversa.", "Say hi to {1}! Only the two of you read this conversation."],
    ["Referência {1}", "Reference {1}"],
    ["Ficha de {1}", "{1}'s sheet"],
    ["Referência de {1}", "Reference of {1}"],
    ["Diário de {1}", "{1}'s journal"],
    ["O que {1} viveu, com as palavras dele(a). Cada entrada pode ser pública ou só sua.", "What {1} has lived through, in their own words. Each entry can be public or private."],
    ["Criar minha conta", "Create my account"],
    ["Conta criada. Bem-vinda(o)!", "Account created. Welcome!"],
    ["Que bom te ver!", "Good to see you!"],
    ["Sua foto", "Your photo"],
    ["Foto trocada!", "Photo changed!"],
    ["Conta nova, sem comissões nem feedbacks", "New account, no commissions or reviews"],
    ["1 comissão recebida", "1 commission received"],
    ["Você ainda não tem pedidos nesta conta. Encontre uma artista e faça o primeiro!", "No orders in this account yet. Find an artist and place your first one!"],
    ["Recusado pela artista", "Declined by the artist"],
    ["Arquivado", "Archived"],
    ["Cada artista com quem você encomenda ganha um cartão aqui.", "Each artist you order from gets a card here."],
    ["fora do ranking", "not ranked"],
    ["Esta artista não usa cartão fidelidade.", "This artist does not use a loyalty card."],
    ["(já usado)", "(already used)"],
    ["Comece uma conversa", "Start a conversation"],
    ["Suas conversas com artistas aparecem aqui.", "Your conversations with artists appear here."],
    ["Abrindo...", "Opening..."],
    ["pública", "public"],
    ["só sua", "private"],
    ["Humana, raposa, robô...", "Human, fox, robot..."],
    ["Aparência, cores, roupas, personalidade, detalhes que a artista precisa saber...", "Looks, colors, clothes, personality, details the artist needs to know..."],
    ["+ referência", "+ reference"],
    ["Referências (até 4)", "References (up to 4)"],
    ["Salve a ficha para enviar as referências.", "Save the sheet to upload references."],
    ["Apagar personagem", "Delete character"],
    ["Confirmar: apagar ficha e diário", "Confirm: delete sheet and journal"],
    ["Personagem apagado.", "Character deleted."],
    ["Ficha salva!", "Sheet saved!"],
    ["Referência enviada!", "Reference uploaded!"],
    ["Título (opcional)", "Title (optional)"],
    ["Título", "Title"],
    ["Querido diário...", "Dear diary..."],
    ["Texto", "Text"],
    ["Nenhuma entrada ainda.", "No entries yet."],
    ["Sem título", "Untitled"],
    ["Entrada guardada.", "Entry saved."],
    ["Perfil público escondido.", "Public profile hidden."],
    ["Perfil público visível.", "Public profile visible."],
    ["Perfil salvo!", "Profile saved!"],
    ["Tema: {1}", "Theme: {1}"],
    ["{1} pontos,", "{1} points,"],
    ["Entrar no {1}", "Join {1}"],
    ["Confirmar {1} (não dá pra trocar depois)", "Confirm {1} (you cannot change it later)"],
    ["Bem-vinda(o) ao {1}!", "Welcome to {1}!"],
    ["Você está no {1}. Desenhe OCs do outro time para pontuar!", "You are on {1}. Draw the other team's OCs to score!"],
    ["Desenhar {1}", "Draw {1}"],
    ["Recado para {1} (opcional)", "Message for {1} (optional)"],
    ["Personagem de {1}. Ela recebe um aviso quando você publicar.", "{1}'s character. They get notified when you publish."],
    ["Sua arte de {1}", "Your art of {1}"],
    ["Revide publicado! +{1} pts", "Revenge published! +{1} pts"],
    ["Troca publicada! +{1} pts", "Trade published! +{1} pts"],
    ["{1}, por {2}", "{1}, by {2}"],
    ["Evento encerrado", "Event over"],
    ["Acaba em", "Ends in"],
    ["Começa em", "Starts in"],
    ["Entrar como artista para escolher um time", "Log in as an artist to pick a team"],
    ["Ainda não tem personagens para troca. Artistas cadastram OCs no painel, na aba Trocas.", "No characters for trade yet. Artists add OCs in the dashboard, under Trades."],
    ["Só artistas participam das trocas. Entre no seu painel primeiro.", "Only artists can take part in trades. Go to your dashboard first."],
    ["Publicar troca", "Publish trade"],
    ["Acabamento", "Finish level"],
    ["Tem cenário (+2)", "Has a background (+2)"],
    ["Desenhei à mão, sem IA e sem traçar arte de outra pessoa.", "I drew it by hand, without AI and without tracing anyone's art."],
    ["Escolher a arte e publicar", "Choose the art and publish"],
    ["Confirme que a arte foi feita à mão, sem IA.", "Confirm the art was made by hand, without AI."],
    ["Ver arte em tela cheia", "View art full screen"],
    ["+ cenário", "+ background"],
    ["Nenhuma troca ainda. Que tal a primeira?", "No trades yet. How about the first one?"],
    ["{1} de {2} vagas ocupadas", "{1} of {2} slots taken"],
    ["Você não vai mais receber avisos de {1}.", "You will no longer get alerts from {1}."],
    ["Pronto! Você vai saber quando {1} abrir vaga.", "Done! You will know when {1} opens a slot."],
    ["Site completo de {1}", "{1}'s full website"],
    ["Ver arte {1} em tela cheia", "View artwork {1} full screen"],
    ["últimas {1}", "last {1}"],
    ["Só tem {1} desse.", "Only {1} of this left."],
    ["{1} no carrinho.", "{1} added to cart."],
    ["Abrir carrinho, {1} item(ns)", "Open cart, {1} item(s)"],
    ["Só tem {1}.", "Only {1} left."],
    ["{1}% de desconto aplicado.", "{1}% discount applied."],
    ["Total: {1}. Guarde seu código:", "Total: {1}. Keep your code:"],
    ["Li as regras de {1} e entendo que o pedido pode ser recusado.", "I have read {1}'s rules and understand the order may be declined."],
    ["✓ {1}% de desconto até {2}. A artista vê o cupom no pedido.", "✓ {1}% off until {2}. The artist sees the coupon on the order."],
    ["✓ {1}% de desconto. A artista vê o cupom no pedido.", "✓ {1}% off. The artist sees the coupon on the order."],
    ["Comunidade de {1}", "{1}'s community"],
    ["Cupom {1} guardado para o seu pedido.", "Coupon {1} saved for your order."],
    ["{1} dias", "{1} days"],
    ["acaba em {1}", "ends in {1}"],
    ["Seu saldo com {1}:", "Your balance with {1}:"],
    ["{1} comissão", "{1} commission"],
    ["{1} comissões", "{1} commissions"],
    ["Você está em #{1}.", "You are #{1}."],
    ["{1} deixou o chat da comunidade desligado. Você ainda pode mandar mensagem privada.", "{1} has the community chat turned off. You can still send a private message."],
    ["{1} pessoa(s) na comunidade. Seja gentil: {2} modera o chat.", "{1} people in the community. Be kind: {2} moderates the chat."],
    ["Personagens de {1} para desenhar", "{1}'s characters to draw"],
    ["para {1}", "for {1}"],
    ["Feedbacks ★ {1}", "Reviews ★ {1}"],
    ["{1} estrela(s)", "{1} star(s)"],
    ["Deixe seu feedback para {1}", "Leave a review for {1}"],
    ["Ele foi para {1} aprovar e logo aparece aqui.", "It was sent to {1} for approval and will show up here soon."],
    ["Esse link de perfil está incompleto.", "This profile link is incomplete."],
    ["Ver outras artistas", "See other artists"],
    ["Confira se o link está certo. Talvez a artista tenha mudado o endereço.", "Check that the link is right. The artist may have changed it."],
    ["Artista na CapiArte", "Artist on CapiArte"],
    ["Preços", "Prices"],
    ["Artista recomendada pela CapiArte", "Artist recommended by CapiArte"],
    ["Arte em tela cheia", "Full-screen artwork"],
    ["Menos", "Less"],
    ["Total:", "Total:"],
    ["Produto digital: a artista envia o arquivo pelo contato que você deixar.", "Digital product: the artist sends the file to the contact you leave."],
    ["Preencha seu nome e um contato.", "Fill in your name and a contact."],
    ["A fila está cheia agora. Ative os avisos e seja a primeira pessoa a saber quando abrir vaga.", "The queue is full right now. Turn on alerts to be the first to know when a slot opens."],
    ["A artista está organizando uma lista de espera. Ative os avisos para saber quando abrir.", "The artist is running a waitlist. Turn on alerts to know when it opens."],
    ["A fila está fechada no momento. Ative os avisos para saber quando abrir.", "The queue is closed right now. Turn on alerts to know when it opens."],
    ["Nenhum / vou mandar as referências", "None / I will send references"],
    ["A artista recebe o link da ficha (se ela for pública).", "The artist gets the sheet link (if it is public)."],
    ["Pose, expressão, cores, para que vai usar...", "Pose, expression, colors, what you will use it for..."],
    ["Pinterest, Drive, ficha do personagem...", "Pinterest, Drive, character sheet..."],
    ["Ao enviar, você recebe um código para acompanhar cada etapa.", "When you send it, you get a code to follow every stage."],
    ["Este pedido vai para a sua conta e ganha carimbo no cartão fidelidade quando for entregue.", "This order goes to your account and earns a loyalty stamp once delivered."],
    ["Crie sua conta de cliente", "Create your client account"],
    ["para juntar pedidos, ganhar carimbos e insígnias.", "to keep your orders together and earn stamps and badges."],
    ["Conte um pouco mais da ideia (pelo menos uma frase).", "Tell a bit more about the idea (at least one sentence)."],
    ["Marque que leu as regras para enviar.", "Confirm you read the rules before sending."],
    ["Enviando...", "Sending..."],
    ["Guarde seu código para acompanhar cada etapa:", "Keep your code to follow every stage:"],
    ["Código copiado!", "Code copied!"],
    ["Usar no pedido", "Use on the order"],
    ["Cada comissão entregue vale um carimbo. Entre na sua conta para ver o seu.", "Each delivered commission earns a stamp. Log in to see yours."],
    ["O ranking começa com a primeira comissão entregue para alguém com conta. Quem sobe ao pódio ganha coroa, espada de prata ou escudo de bronze.", "The ranking starts with the first commission delivered to someone with an account. The top three get a crown, a silver sword or a bronze shield."],
    ["Chat", "Chat"],
    ["Mensagens do chat", "Chat messages"],
    ["Ninguém falou ainda. Comece a conversa!", "Nobody has said anything yet. Start the conversation!"],
    ["Mensagem para o chat", "Message for the chat"],
    ["A artista pausou suas mensagens neste chat.", "The artist paused your messages in this chat."],
    ["Desenhar", "Draw"],
    ["Ainda sem feedbacks aprovados.", "No approved reviews yet."],
    ["Nota", "Rating"],
    ["Com o código, seu feedback ganha o selo de cliente verificado.", "With the code, your review gets the verified client label."],
    ["Escreva o seu feedback.", "Write your review."],
    ["Obrigada pelo feedback!", "Thanks for the review!"],
    ["Meu painel — CapiArte", "My dashboard — CapiArte"],
    ["Ver meu perfil", "See my profile"],
    ["Painel da artista", "Artist dashboard"],
    ["Copiar link", "Copy link"],
    ["Até 25/12 o site muda para", "By Dec 25 the site moves to"],
    [", e seu link vira capiarte.com.br/", ", and your link becomes capiarte.com.br/"],
    ["seu-nome", "your-name"],
    ["Início", "Home"],
    ["Pedidos", "Orders"],
    ["Perfil", "Profile"],
    ["Artes", "Art"],
    ["Seu perfil já existe!", "Your profile exists!"],
    ["Agora complete em 3 passos: envie suas artes, monte a tabela de preços e ative as notificações deste aparelho.", "Now finish it in 3 steps: upload your art, set up your price list and turn on notifications on this device."],
    ["1. Enviar artes", "1. Upload art"],
    ["2. Preços e regras", "2. Prices and rules"],
    ["3. Notificações", "3. Notifications"],
    ["Conta de administração", "Admin account"],
    ["Esta conta tem sempre todas as permissões da central: códigos de acesso, eventos, moderação, clientes e planos.", "This account always has every hub permission: access codes, events, moderation, clients and plans."],
    ["Abrir administração", "Open admin"],
    ["Editar o site", "Edit the site"],
    ["vagas ocupadas", "slots taken"],
    ["pedidos ativos", "active orders"],
    ["feedbacks esperando", "reviews waiting"],
    ["pessoas te seguindo", "people following you"],
    ["Sua fila", "Your queue"],
    ["Abrir, fechar ou deixar em lista de espera. Quem te segue recebe notificação quando você abre.", "Open, close or keep a waitlist. Followers get a notification when you open."],
    ["Aberta", "Open"],
    ["Fechada", "Closed"],
    ["Notificações neste aparelho", "Notifications on this device"],
    ["Receba aviso de pedido novo e de feedback para aprovar, mesmo com o site fechado.", "Get alerts for new orders and reviews to approve, even with the site closed."],
    ["Ativar notificações", "Turn on notifications"],
    ["No iPhone: toque em Compartilhar e depois em \"Adicionar à Tela de Início\". Abra a CapiArte por lá e ative aqui.", "On iPhone: tap Share, then \"Add to Home Screen\". Open CapiArte from there and turn it on here."],
    ["Avisar quem te segue", "Notify your followers"],
    ["Uma mensagem curta que chega no celular de quem ativou notificações no seu perfil. Uma a cada 6 horas.", "A short message sent to the phones of people who turned on notifications for your profile. One every 6 hours."],
    ["Mensagem", "Message"],
    ["Ex.: Abro 3 vagas de chibi sexta às 18h!", "E.g. Opening 3 chibi slots Friday at 6pm!"],
    ["Enviar aviso", "Send alert"],
    ["Ativos", "Active"],
    ["Entregues", "Delivered"],
    ["Recusados", "Declined"],
    ["Arquivados", "Archived"],
    ["Só você vê esta lista. O que você aprovar aparece no seu perfil; o resto fica só aqui.", "Only you see this list. What you approve appears on your profile; the rest stays here."],
    ["Esperando sua aprovação", "Waiting for your approval"],
    ["Aparecendo no perfil", "Showing on your profile"],
    ["Sua lojinha", "Your shop"],
    ["Venda adesivos, prints, brushes, packs de emotes e o que mais quiser. A lojinha fica aberta mesmo com a fila de comissões fechada, e as vendas não ocupam vaga.", "Sell stickers, prints, brushes, emote packs and anything else. The shop stays open even with the commission queue closed, and sales do not take up slots."],
    ["Lojinha aberta no meu perfil", "Shop open on my profile"],
    ["Entrega e retirada (para produtos físicos)", "Shipping and pickup (for physical products)"],
    ["Ex.: Envio pelos Correios ou retirada em Salvador", "E.g. Shipping by mail or pickup in Salvador"],
    ["Novo produto", "New product"],
    ["Salvar lojinha", "Save shop"],
    ["Cadastre seus OCs para outras artistas desenharem, e desenhe os delas na", "Add your OCs for other artists to draw, and draw theirs on the"],
    ["página de trocas", "trades page"],
    [". Só arte feita à mão.", ". Handmade art only."],
    ["Seus personagens para troca", "Your characters for trade"],
    ["Artes que você recebeu", "Art you received"],
    ["Artes que você fez", "Art you made"],
    ["Clientes com conta ganham carimbo no cartão e sobem no ranking a cada comissão que você marca como entregue. Só você vê e mexe na sua comunidade.", "Clients with an account get a stamp and climb the ranking for each commission you mark as delivered. Only you can see and manage your community."],
    ["Chat e cartão fidelidade", "Chat and loyalty card"],
    ["Chat da comunidade ligado no meu perfil", "Community chat on for my profile"],
    ["Usar cartão fidelidade", "Use a loyalty card"],
    ["Carimbos para completar o cartão", "Stamps to complete the card"],
    ["Prêmios do cartão", "Card rewards"],
    ["Adicionar prêmio", "Add reward"],
    ["Salvar", "Save"],
    ["Cupons públicos aparecem no seu perfil com contagem regressiva. Os outros só funcionam para quem tem o código.", "Public coupons appear on your profile with a countdown. The others only work for people who have the code."],
    ["Novo cupom", "New coupon"],
    ["Salvar cupons", "Save coupons"],
    ["Mensagens privadas", "Private messages"],
    ["Sua comunidade", "Your community"],
    ["Chat do perfil", "Profile chat"],
    ["Fale como artista", "Write as the artist"],
    ["Mensagem no chat", "Chat message"],
    ["Quem é você", "About you"],
    ["Nome artístico", "Artist name"],
    ["Link do perfil", "Profile link"],
    ["Cidade e estado", "City and state"],
    ["Ex.: Recife, PE", "E.g. Recife, PE"],
    ["Escreva como no exemplo, com a sigla do estado no fim. É assim que clientes da sua cidade te encontram na busca.", "Write it like the example, with the state code at the end. That is how clients in your city find you in search."],
    ["Cor do perfil", "Profile color"],
    ["Verde-mata", "Forest green"],
    ["Anil", "Indigo"],
    ["Branco", "White"],
    ["Estilos (até 10)", "Styles (up to 10)"],
    ["Ex.: chibi", "E.g. chibi"],
    ["Adicionar", "Add"],
    ["Valores em reais, sem centavos quebrados.", "Prices in Brazilian reais, whole amounts."],
    ["Adicionar item", "Add item"],
    ["Fila e etapas", "Queue and stages"],
    ["Vagas ao mesmo tempo", "Slots at once"],
    ["Etapas do pedido (separe com vírgula)", "Order stages (separate with commas)"],
    ["Da primeira até a entrega. Ex.: Na fila, Esboço, Lineart, Cor, Entregue", "From the first to delivery. E.g. In queue, Sketch, Lineart, Color, Delivered"],
    ["Desenho (um por linha)", "Will draw (one per line)"],
    ["Não desenho (um por linha)", "Won't draw (one per line)"],
    ["Redes e Discord", "Socials and Discord"],
    ["seuperfil", "yourprofile"],
    ["voce.bsky.social", "you.bsky.social"],
    ["Webhook do Discord (opcional)", "Discord webhook (optional)"],
    ["No seu servidor: Configurações do canal, Integrações, Webhooks, Novo webhook, Copiar URL. Fica escondido, só o worker usa.", "In your server: Channel settings, Integrations, Webhooks, New webhook, Copy URL. It stays hidden; only the server uses it."],
    ["Suas artes", "Your art"],
    ["Escolha várias artes de uma vez. Antes de publicar, você ajusta recorte, zoom e tamanho de cada uma, e a CapiArte salva em WEBP para o perfil abrir rápido. GIF vai como está, para manter a animação. Só arte feita por você, sem IA generativa.", "Pick several artworks at once. Before publishing you adjust crop, zoom and size for each, and CapiArte saves them as WEBP so your profile loads fast. GIFs stay as they are to keep the animation. Only art you made, no generative AI."],
    ["Foto de perfil", "Profile photo"],
    ["Capa", "Banner"],
    ["Portfólio (até 12)", "Portfolio (up to 12)"],
    ["Oi, {1}!", "Hi, {1}!"],
    ["de {1} vagas ocupadas", "of {1} slots taken"],
    ["{1}% do perfil pronto", "{1}% of profile done"],
    ["Aviso enviado para {1} pessoa(s).", "Alert sent to {1} person(s)."],
    ["Lojinha • {1}", "Shop • {1}"],
    ["({1} personagens)", "({1} characters)"],
    ["Entrega: {1}", "Shipping: {1}"],
    ["Cupom {1} ({2}% off)", "Coupon {1} ({2}% off)"],
    ["{1} (ver ficha)", "{1} (see sheet)"],
    ["{1} (ficha privada)", "{1} (private sheet)"],
    ["Referências: {1}", "References: {1}"],
    ["Código do cliente: {1}", "Client code: {1}"],
    ["Etapa atualizada: o cliente já vê \"{1}\".", "Stage updated: the client now sees \"{1}\"."],
    ["Tirar {1}", "Remove {1}"],
    ["Trocar {1}", "Replace {1}"],
    ["Enviar {1}", "Upload {1}"],
    ["Apagar {1}", "Delete {1}"],
    ["Cabem mais {1} arte(s). Vou abrir as primeiras.", "There is room for {1} more artwork(s). Opening the first ones."],
    ["{1} artes publicadas!", "{1} artworks published!"],
    ["{1} carimbos", "{1} stamps"],
    ["{1} uso(s)", "{1} use(s)"],
    ["{1} cupom(ns) salvo(s).", "{1} coupon(s) saved."],
    ["{1} feedback(s)", "{1} review(s)"],
    ["{1} de {2} carimbos", "{1} of {2} stamps"],
    ["Usar prêmio {1}º", "Use reward #{1}"],
    ["Saldo: {1}", "Balance: {1}"],
    ["Comece a conversa com {1}.", "Start the conversation with {1}."],
    ["Foto de {1}", "Photo of {1}"],
    ["Evento: {1}", "Event: {1}"],
    ["você está no {1}", "you are on {1}"],
    ["por {1}", "by {1}"],
    ["{1} pts", "{1} pts"],
    ["Banner do perfil", "Profile banner"],
    ["Bio e cidade", "Bio and city"],
    ["3 artes no portfólio", "3 artworks in your portfolio"],
    ["Uma rede social", "One social link"],
    ["Perfil completo! Agora é só divulgar seu link.", "Profile complete! Now share your link."],
    ["Falta pouco pro seu perfil ficar pronto", "Your profile is almost ready"],
    ["Vamos montar seu perfil?", "Shall we set up your profile?"],
    ["Perfis completos aparecem mais na vitrine e passam mais confiança pra quem encomenda. Toque num item pra ir direto.", "Complete profiles show up more and earn more trust from clients. Tap an item to jump to it."],
    ["Na prévia o editor não salva. No site publicado, este botão abre o site com o modo edição.", "The editor does not save in preview. On the live site, this button opens the site in edit mode."],
    ["Você está editando este perfil pela administração. Tudo que salvar muda o perfil da artista.", "You are editing this profile as admin. Everything you save changes the artist's profile."],
    ["Sair deste perfil", "Leave this profile"],
    ["Link copiado!", "Link copied!"],
    ["Fila aberta! Seus seguidores foram avisados.", "Queue open! Your followers were notified."],
    ["Fila em lista de espera.", "Queue set to waitlist."],
    ["Fila fechada.", "Queue closed."],
    ["Pronto! Você vai saber de cada pedido novo.", "Done! You will hear about every new order."],
    ["Escreva a mensagem do aviso.", "Write the alert message."],
    ["Nenhum pedido ativo. Quando alguém encomendar, aparece aqui e no seu celular.", "No active orders. When someone orders, it shows up here and on your phone."],
    ["Nada por aqui.", "Nothing here."],
    ["Etapa do pedido", "Order stage"],
    ["Recusar", "Decline"],
    ["Reativar", "Reactivate"],
    ["Arquivar", "Archive"],
    ["Copiar link de acompanhamento", "Copy tracking link"],
    ["Link copiado. Mande para o cliente!", "Link copied. Send it to the client!"],
    ["físico", "physical"],
    [", já descontado do total", ", already taken off the total"],
    ["Personagem:", "Character:"],
    ["Confirmar", "Confirm"],
    ["Pedido atualizado.", "Order updated."],
    ["Nenhum feedback esperando.", "No reviews waiting."],
    ["Nenhum feedback no perfil ainda.", "No reviews on your profile yet."],
    ["Tirar do perfil", "Remove from profile"],
    ["Aprovar", "Approve"],
    ["Aprovado! Já aparece no seu perfil.", "Approved! It now shows on your profile."],
    ["Saiu do perfil.", "Removed from the profile."],
    ["Feedback apagado.", "Review deleted."],
    ["Ex.: Meio corpo", "E.g. Half body"],
    ["Nome do item", "Item name"],
    ["Preço em reais", "Price in reais"],
    ["O que inclui", "What is included"],
    ["Tirar item", "Remove item"],
    ["Salvando...", "Saving..."],
    ["foto de perfil", "profile photo"],
    ["nova arte", "new artwork"],
    ["Escolha imagens PNG, JPG, WEBP ou GIF.", "Choose PNG, JPG, WEBP or GIF images."],
    ["O portfólio está cheio (12 artes). Apague uma para enviar outra.", "The portfolio is full (12 artworks). Delete one to upload another."],
    ["Nova arte", "New artwork"],
    ["Publicada!", "Published!"],
    ["Imagem apagada.", "Image deleted."],
    ["Nenhum cupom ainda.", "No coupons yet."],
    ["No carimbo número", "At stamp number"],
    ["Ex.: 10% de desconto", "E.g. 10% off"],
    ["Prêmio", "Reward"],
    ["Tirar prêmio", "Remove reward"],
    ["Comunidade salva!", "Community saved!"],
    ["Desconto em %", "Discount %"],
    ["Vale até", "Valid until"],
    ["Usos máximos (0 = sem limite)", "Maximum uses (0 = unlimited)"],
    ["no perfil", "on profile"],
    ["Apagar cupom", "Delete coupon"],
    ["Quando clientes com conta fizerem pedidos, eles aparecem aqui.", "When clients with an account place orders, they appear here."],
    ["silenciada(o)", "muted"],
    ["+ carimbo", "+ stamp"],
    ["− carimbo", "− stamp"],
    ["Prêmio marcado como usado.", "Reward marked as used."],
    ["Crédito que essa pessoa tem com você", "Credit this person has with you"],
    ["Saldo em reais", "Balance in reais"],
    ["Salvar saldo", "Save balance"],
    ["Saldo atualizado.", "Balance updated."],
    ["Liberar chat", "Unmute"],
    ["Silenciar", "Mute"],
    ["Ninguém falou no chat ainda.", "Nobody has used the chat yet."],
    ["O chat está desligado no seu perfil.", "Chat is turned off on your profile."],
    ["Nenhuma mensagem ainda.", "No messages yet."],
    ["Responder", "Reply"],
    ["Resposta", "Reply"],
    ["Foto do produto", "Product photo"],
    ["Enviar foto", "Upload photo"],
    ["Salve para enviar foto", "Save to upload a photo"],
    ["Salve a lojinha primeiro, depois envie a foto.", "Save the shop first, then upload the photo."],
    ["Nome do produto", "Product name"],
    ["Tipo", "Type"],
    ["Estoque", "Stock"],
    ["Estoque (vazio = sem limite)", "Stock (empty = unlimited)"],
    ["Vazio = sem limite", "Empty = unlimited"],
    ["Tamanho, material, o que vem no pack...", "Size, material, what is in the pack..."],
    ["À venda", "For sale"],
    ["Tirar foto", "Remove photo"],
    ["Apagar produto", "Delete product"],
    ["Limite de 24 produtos.", "Limit of 24 products."],
    ["Lojinha salva!", "Shop saved!"],
    ["Foto publicada!", "Photo published!"],
    ["escolha seu time", "pick your team"],
    ["Nenhum personagem ainda. Cadastre pelo menos um com foto para aparecer na página de trocas.", "No characters yet. Add at least one with a photo to appear on the trades page."],
    ["+ foto", "+ photo"],
    ["Nome do personagem", "Character name"],
    ["Aparência, cores, o que pode ou não mudar...", "Looks, colors, what can and cannot change..."],
    ["Salve para enviar fotos.", "Save to upload photos."],
    ["Aberto para troca", "Open for trades"],
    ["Personagem salvo!", "Character saved!"],
    ["Quando alguém desenhar seus OCs, aparece aqui.", "When someone draws your OCs, it shows up here."],
    ["Escolha um OC na página de trocas e desenhe!", "Pick an OC on the trades page and draw it!"],
    ["revide", "revenge"],
    ["Mostrar", "Show"],
    ["Ocultar", "Hide"],
    ["Não deu certo ({1}).", "That did not work ({1})."],
    ["Tudo que você mudou ({1})", "Everything you changed ({1})"],
    ["Salvo, já aparece pra todo mundo", "Saved, everyone can see it now"],
    ["Editar esta página", "Edit this page"],
    ["Editor do site", "Site editor"],
    ["Administração", "Admin"],
    ["Cores", "Colors"],
    ["Tudo que mudei", "Everything I changed"],
    ["Ver portão", "Preview gate"],
    ["Sair do editor", "Leave the editor"],
    ["Terminar edição", "Finish editing"],
    ["Clique em qualquer texto, imagem ou link para trocar.", "Click any text, image or link to change it."],
    ["Aqui não tem texto nem imagem. Clique bem em cima das letras.", "There is no text or image here. Click right on the letters."],
    ["Muda esse texto em todas as páginas onde ele aparece igualzinho.", "Changes this text on every page where it appears exactly like this."],
    ["Link (para onde leva)", "Link (where it goes)"],
    ["Voltar ao original", "Restore original"],
    ["Editar texto", "Edit text"],
    ["Escolha uma imagem.", "Choose an image."],
    ["Imagem grande demais (máx. 20 MB).", "Image too large (max 20 MB)."],
    ["A imagem entra do jeitinho que você enviar.", "The image is used exactly as you upload it."],
    ["Voltar à original", "Restore original"],
    ["Essa imagem é de uma artista. Para trocar, use \"Editar perfil\" na central.", "This image belongs to an artist. To change it, use \"Edit profile\" in the hub."],
    ["Trocar imagem", "Replace image"],
    ["Trocar imagem de fundo", "Replace background image"],
    ["Dourado", "Gold"],
    ["Dourado claro", "Light gold"],
    ["Dourado escuro", "Dark gold"],
    ["Azul do fundo", "Background blue"],
    ["Azul médio", "Medium blue"],
    ["Azul claro", "Light blue"],
    ["Verde escuro", "Dark green"],
    ["Verde médio", "Medium green"],
    ["Verde claro", "Light green"],
    ["Texto (branco)", "Text (white)"],
    ["Cores do site", "Site colors"],
    ["Voltar às cores originais", "Restore original colors"],
    ["Link", "Link"],
    ["Imagem", "Image"],
    ["Desfazer", "Undo"],
    ["Nada mudado ainda.", "Nothing changed yet."],
    ["Idioma", "Language"],
    ["Moeda", "Currency"]
  ]);

  window.CAP_LOCALE = { en: "en-US", es: "es-ES" }[lang] || "pt-BR";

  var langIdx = lang === "en" ? 1 : lang === "es" ? 2 : 0;
  var dictionary = {};
  var templates = [];

  TRANSLATIONS.forEach(function (entry) {
    var target = entry[langIdx];
    if (target === undefined) return;
    var key = entry[0].trim();
    if (!/\{\d\}/.test(key)) {
      dictionary[key] = target.trim();
      return;
    }
    var literal = key.replace(/\{\d\}/g, "");
    var numericOnly = literal.trim().length < 9 && /^\{1\}/.test(key);
    var order = [];
    var source = key.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{(\d)\}/g, function (_, n) {
      order.push(n);
      return numericOnly && n === "1" ? "([\\d.,+]+)" : "([\\s\\S]*?)";
    });
    templates.push({ regex: new RegExp("^" + source + "$"), order: order, target: target.trim(), weight: literal.length });
  });
  templates.sort(function (a, b) { return b.weight - a.weight; });

  function lookup(text, depth) {
    if (Object.prototype.hasOwnProperty.call(dictionary, text)) return dictionary[text];
    if (depth > 3) return null;
    var i, match;
    function part(value) {
      var trimmed = value.trim();
      var result = trimmed ? lookup(trimmed, depth + 1) : null;
      return result === null ? value : value.replace(trimmed, function () { return result; });
    }
    for (i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(text)) return text.replace(PATTERNS[i][0], PATTERNS[i][langIdx]);
    }
    match = /^([\s\S]+)\. (Próxima: [\s\S]+)$/.exec(text);
    if (match) return part(match[1]) + ". " + part(match[2]);
    match = /^(\d+ (?:comiss|feedback)[^•]+?) e (\d+ [^•]+)$/.exec(text);
    if (match) return part(match[1]) + " and " + part(match[2]);
    for (i = 0; i < templates.length; i++) {
      match = templates[i].regex.exec(text);
      if (!match) continue;
      var values = {};
      templates[i].order.forEach(function (n, index) { values[n] = part(match[index + 1]); });
      return templates[i].target.replace(/\{(\d)\}/g, function (_, n) { return values[n] === undefined ? "" : values[n]; });
    }
    if (text.indexOf(" • ") > -1) {
      var joined = text.split(" • ").map(part).join(" • ");
      if (joined !== text) return joined;
    }
    return null;
  }

  function translate(text) {
    var trimmed = text.trim();
    if (!trimmed) return null;
    var result = lookup(trimmed.replace(/\s+/g, " "), 0);
    if (result === null || result === trimmed) return null;
    return text.replace(trimmed, function () { return result; });
  }

  // Text written by users must stay exactly as they typed it.
  var USER_CONTENT = "script,style,textarea,[translate=no],.bio,.fb p,.msg p,.bolha b,.pedido .txt,.legenda b,.rodinha span,.entrada p,.preco p,.produto h3,.produto p";
  var ATTRIBUTES = ["placeholder", "aria-label", "title", "alt"];

  function translateText(node) {
    if (node.nodeValue === node._capOutput) return;
    var parent = node.parentElement;
    if (!parent || parent.closest(USER_CONTENT)) return;
    var translated = translate(node.nodeValue);
    if (translated === null) return;
    node._capOutput = translated;
    node.nodeValue = translated;
  }

  function translateAttributes(element) {
    ATTRIBUTES.forEach(function (name) {
      var value = element.getAttribute(name);
      if (!value) return;
      var translated = translate(value);
      if (translated !== null) element.setAttribute(name, translated);
    });
  }

  function walkAndTranslate(root) {
    if (root.nodeType === 3) return translateText(root);
    if (root.nodeType !== 1) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node, nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(translateText);
    translateAttributes(root);
    root.querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach(translateAttributes);
  }

  if (langIdx) {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        if (mutation.type === "characterData") translateText(mutation.target);
        else if (mutation.type === "attributes") translateAttributes(mutation.target);
        else mutation.addedNodes.forEach(walkAndTranslate);
      });
    });
    var startObserver = function () {
      walkAndTranslate(document.body);
      var title = document.querySelector("title");
      var translateTitle = function () {
        var translated = translate(document.title);
        if (translated !== null) document.title = translated;
      };
      translateTitle();
      if (title) new MutationObserver(translateTitle).observe(title, { childList: true });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRIBUTES
      });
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

  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (err) {}
  }

  function setLanguage(code) {
    if (code === lang) return;
    save("cap-lang", code);
    var url = new URL(location.href);
    url.searchParams.delete("l");
    if (code === "en" && url.pathname === "/") url.pathname = "/en";
    else if (code !== "en" && /^\/en\/?$/.test(url.pathname)) url.pathname = "/";
    if (url.href === location.href) location.reload();
    else location.href = url.href;
  }

  function setCurrency(code) {
    save("cap-moeda", code);
    (code === "BRL" ? Promise.resolve() : fetchExchangeRates())
      .catch(function () {})
      .then(function () { location.reload(); });
  }

  function mountSelector() {
    var drawer = document.querySelector(".gaveta");
    var target = innerWidth <= 700 && drawer
      ? drawer
      : document.querySelector(".acoes-topo") || document.querySelector(".topo nav") || document.querySelector(".topo .barra");
    if (!target || document.getElementById("lingua")) return;

    var toggle = CAP.el("div", { className: "lingua", role: "group", "aria-label": "Idioma / Language" },
      ["pt", "en", "es"].map(function (code) {
        return CAP.el("button", {
          type: "button",
          lang: code,
          text: code.toUpperCase(),
          "aria-pressed": String(code === lang),
          onclick: function () { setLanguage(code); }
        });
      }));
    var currency = CAP.el("select", { className: "moeda", "aria-label": "Moeda" },
      [["BRL", "R$"], ["USD", "US$"], ["EUR", "€"]].map(function (item) {
        return CAP.el("option", { value: item[0], text: item[1] });
      }));
    currency.value = CAP.currency();
    currency.onchange = function () { setCurrency(currency.value); };

    var box = CAP.el("div", { id: "lingua", className: "lingua-caixa" }, [toggle, currency]);
    target.insertBefore(box, target.firstChild);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSelector);
  else mountSelector();

  window.CAP_LANG = lang;
})();
