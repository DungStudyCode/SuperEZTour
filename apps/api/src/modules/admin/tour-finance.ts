import type {PoolClient} from 'pg';

const currency={type:'string',enum:['KRW','VND']};
export const financeInput={type:'object',additionalProperties:false,
  required:['unit','costAmount','costCurrency','saleAmount','saleCurrency'],properties:{
    unit:{type:'string',enum:['person','group']},costAmount:{type:['integer','null'],minimum:0,maximum:2147483647},
    saleAmount:{type:['integer','null'],minimum:1,maximum:2147483647},costCurrency:currency,saleCurrency:currency,
  }};
export const financeOutput={...financeInput,properties:{...financeInput.properties,
  profit:{type:['integer','null']},margin:{type:['number','null']}}};
export type TourFinance={unit:'person'|'group';costAmount:number|null;costCurrency:'KRW'|'VND';saleAmount:number|null;saleCurrency:'KRW'|'VND'};
export async function readTourFinance(db:Pick<PoolClient,'query'>,id:string){
  const {rows:[row]}=await db.query<TourFinance>(`SELECT unit,cost_amount AS "costAmount",cost_currency AS "costCurrency",
    sale_amount AS "saleAmount",sale_currency AS "saleCurrency" FROM superez_catalog.private_tour_finance WHERE product_id=$1`,[id]);
  if(!row)return undefined;
  const profit=row.costCurrency===row.saleCurrency&&row.costAmount!==null&&row.saleAmount!==null?row.saleAmount-row.costAmount:null;
  return {...row,profit,margin:profit!==null&&row.saleAmount!==null?profit/row.saleAmount*100:null};
}
export async function saveTourFinance(db:PoolClient,id:string,data:TourFinance){
  await db.query(`INSERT INTO superez_catalog.private_tour_finance
    (product_id,unit,cost_amount,cost_currency,sale_amount,sale_currency) VALUES($1,$2,$3,$4,$5,$6)
    ON CONFLICT(product_id) DO UPDATE SET unit=excluded.unit,cost_amount=excluded.cost_amount,
      cost_currency=excluded.cost_currency,sale_amount=excluded.sale_amount,sale_currency=excluded.sale_currency`,
  [id,data.unit,data.costAmount,data.costCurrency,data.saleAmount,data.saleCurrency]);
}
