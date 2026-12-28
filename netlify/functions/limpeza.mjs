import {getStore} from '@netlify/blobs';
import {cleanup} from '../../cloud.mjs';
export const config={schedule:'@daily'};
export default async()=>{console.log('Salas apagadas:',await cleanup(getStore({name:'golaco-salas-v1',consistency:'strong'})))};
