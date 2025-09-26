import whatsappService from './whatsappService.js';

class MessageHandler {
  async handleIncomingMessage(message, senderInfo) {
    if (message?.type === 'text') {
      const incomingMessage = message.text.body.toLowerCase().trim(); 
      
      if(this.isGreeting(incomingMessage)) {
        await this.sendWelcomeMessage(message.from, message.id,senderInfo);
        await this.sendWelcomeMenu(message.from);
      }else{
        const response = `Echo: ${message.text.body}`;
        await whatsappService.sendMessage(message.from, response, message.id);
      }
      await whatsappService.markAsRead(message.id);
    }else if(message?.type === "interactive") {
      const formattedNumber = message.from; 
      const selectedOption = message?.interactive?.button_reply?.id; 
      console.log("DEBUG >> opción recibida:", selectedOption);
      await this.handleMenuOption(formattedNumber, selectedOption, message.id);
      await whatsappService.markAsRead(message.id); 
    }
  }

  isGreeting(message) {
    const greetings = ["hi", "hello", "hey", "greetings", "hola", "buenas tardes", "buenas noches", "como estas?"];
    return greetings.includes(message);
  }

  getSenderName(senderInfo) {
    return senderInfo.profile?.name || senderInfo.wa_id;
  }

  getFirstName = (fullName) => {
    const nameParts = fullName.split(' ');
    return nameParts[0];
  }

  async sendWelcomeMessage(to, messageId, senderInfo) {
    const name = this.getSenderName(senderInfo);
    const firstName = this.getFirstName(name);
    const welcomeMessage = `Hola ${firstName} 👋, ¡qué alegría tenerte en nuestra clínica dental! Cuéntame, ¿cómo puedo ayudarte hoy?`; 
    await whatsappService.sendMessage(to, welcomeMessage, messageId);
  }

  async sendWelcomeMenu(to){
    const menuMessage = "Elige una opcion"
    const buttons = [
      {
        type: "reply", reply: { id: "opcion_1", title: "Agendar" }
      },
      {
        type: "reply", reply: { id: "opcion_2", title: "Consultar" }
      },
      {
        type: "reply", reply: { id: "opcion_3", title: "Ubicación" }
      }
    ];
    await whatsappService.sendInteractiveButtons(to, menuMessage, buttons);
  }

  async handleMenuOption(to, selectedOption, messageId) {
    
    let response;
    switch(selectedOption) {
      case "opcion_1":
        response = "Agendar";
        break;
      case "opcion_2":
        response = "Realiza tu consulta";
        break;
      case "opcion_3":
        response = "Nuestra ubicación es: Calle Falsa 123, Ciudad Ejemplo.";
        break;
      default:
        response = "Lo siento, no entendí esa opción. Por favor, elige una de las opciones del menú.";
    }
    await whatsappService.sendMessage(to, response, messageId);
  }  

}
    

export default new MessageHandler();