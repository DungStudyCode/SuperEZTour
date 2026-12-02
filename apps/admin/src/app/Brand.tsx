import mark from '../../../web/public/assets/brand/zizi-mascot.png';
import css from './brand.module.css';

export function Brand({compact=false}:{compact?:boolean}){
  return <span className={css.brand} aria-label="Super EZ Tour">
    <img src={mark} alt="" width={34} height={34}/>
    {!compact&&<span>SUPER <b>EZ</b> TOUR</span>}
  </span>;
}
