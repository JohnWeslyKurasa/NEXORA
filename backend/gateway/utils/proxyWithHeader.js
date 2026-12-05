import proxy from "express-http-proxy"

export const proxyWithHeaders=(serviceUrl)=>{
    return proxy(
        serviceUrl,
        {
            proxyReqOptDecorator:(proxyReqOpts,srcReq)=>{
                if(srcReq.user){
                    proxyReqOpts.headers["x-user-id"]=srcReq.user.userId
                }
                // Forward session cookie so downstream services (billing etc.) can read it
                if(srcReq.headers.cookie){
                    proxyReqOpts.headers["cookie"]=srcReq.headers.cookie
                }
                return proxyReqOpts
            }
        }
    )
}
