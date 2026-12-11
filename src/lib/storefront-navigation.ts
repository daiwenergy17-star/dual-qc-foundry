export const storefrontCategories=[
 {id:"services",label:"บริการ & ราคา"},
 {id:"estimator",label:"ประเมินงบ 30 วิ"},
 {id:"queue",label:"คิวงานสด"},
 {id:"cases",label:"แฟ้มงานจริง"},
 {id:"proof",label:"ทดลองระบบ"}
] as const;
export type StorefrontCategory=(typeof storefrontCategories)[number]["id"];
export type StorefrontView="home"|StorefrontCategory;
export interface CategoryMenuOption{id:StorefrontView;label:string;}
export function getCategoryMenuOptions(active:StorefrontCategory):CategoryMenuOption[]{
 return [...storefrontCategories.filter((item)=>item.id!==active),{id:"home",label:"หน้าหลัก"}];
}
