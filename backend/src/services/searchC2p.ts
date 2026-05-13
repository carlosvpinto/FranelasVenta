import { encrypt } from './crypto.js';

export const searchC2p = async (
    data: any, 
    merchantId: string, 
    integratorId: string, 
    terminalId: string, 
    clientId: string
) => {
    const secretKey = process.env.SECRETKEY || '';
    const phoneNumber = process.env.PHONE_NUMBER || '';

    // 1. TRADUCTOR DE TELÉFONO (Si empieza con 0, lo cambia a 58)
    let phoneFormatted = data.customerPhoneNumber;
    if (phoneFormatted.startsWith('0')) {
        phoneFormatted = '58' + phoneFormatted.slice(1);
    }

    // 2. TRADUCTOR DE FECHA (Convierte de DD/MM/YYYY a YYYY-MM-DD)
    let dateFormatted = data.transactionDate;
    if (dateFormatted.includes('/')) {
        const [day, month, year] = dateFormatted.split('/');
        dateFormatted = `${year}-${month}-${day}`;
    }

    // Imprimimos para confirmar que lo arregló
    console.log("➡️ Datos formateados enviados al Banco:", { 
        amount: data.amount, 
        phone: phoneFormatted, 
        date: dateFormatted,
        ref: data.refNumber
    });

    const body = {
        merchant_identify: {
            integratorId: Number(integratorId),
            merchantId: Number(merchantId),
            terminalId: terminalId
        },
        client_identify: {
            ipaddress: '127.0.0.1',
            browser_agent: 'Chrome 18.1.3',
            mobile: {
                manufacturer: 'Samsung',
            }
        },
        search_by: {
            amount: parseFloat(data.amount), // Convertimos a número por seguridad
            currency: 'ves',
            destination_mobile_number: encrypt(phoneNumber, secretKey), 
            origin_mobile_number: encrypt(phoneFormatted, secretKey), 
            payment_reference: data.refNumber,
            trx_date: dateFormatted,
            
            // Agregamos esto para apagar el error 0180
            invoice_number: "PAGO MOVIL" 
        }
    };

    const requestOptions = {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'X-IBM-Client-ID': clientId
        },
        body: JSON.stringify(body)
    };
    
    const res = await fetch('https://apimbu.mercantilbanco.com/mercantil-banco/prod/v1/mobile-payment/search', requestOptions);
    return res.json();
};