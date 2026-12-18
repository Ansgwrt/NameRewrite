package main

import (
	"fmt"
	"os"

	"github.com/Ansgwrt/NameRewrite/sdk/pluginsdk"
)

func main() {
	if err := pluginsdk.Serve(NewPlugin()); err != nil {
		fmt.Fprintf(os.Stderr, "NameRewrite 退出异常: %v\n", err)
		os.Exit(1)
	}
}
