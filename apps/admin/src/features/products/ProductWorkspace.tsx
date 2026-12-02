import {Construction} from 'lucide-react';
import {Link} from 'react-router-dom';
import {Heading} from '../../ui/components';
import css from './products.module.css';

export function ComingSoon({title,description,product=false}:{title:string;description:string;product?:boolean}){
  return <><Heading title={title}/><div className={css.coming}>
    <span><Construction size={28}/></span><p>{description}</p>
    <h2>Đang phát triển</h2>
    <Link className="link-button" to={product?'/products':'/dashboard'}>Quay về {product?'quản lý sản phẩm':'tổng quan'}</Link>
  </div></>;
}
